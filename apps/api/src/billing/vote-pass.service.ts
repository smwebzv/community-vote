import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { paddleGet } from './paddle.client';
import { votePassForPrice, type VotePassSize } from './plans';

/** The parts of a Paddle transaction a vote pass is granted from. */
export type PaidTransaction = {
  id: string;
  status: string;
  customerId: string | null;
  userId: string | null;
  priceIds: string[];
};

/** A transaction as the Paddle REST API returns it (snake_case), as far as we read it. */
export type ApiTransaction = {
  id?: string;
  status?: string;
  customer_id?: string | null;
  custom_data?: { userId?: string } | null;
  items?: { price?: { id?: string } | null; price_id?: string }[] | null;
};

/** Paid, or paid and fully processed: either means the money is in. */
const PAID = new Set(['paid', 'completed']);

/**
 * Votes paid for once. A pass is granted from a paid Paddle transaction for a
 * vote-pass price, at most once per transaction, by whichever comes first:
 * the browser confirming right after checkout, or the webhook.
 */
@Injectable()
export class VotePassService {
  private readonly logger = new Logger(VotePassService.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Sizes of the passes this user has not used yet, smallest first. */
  async unused(userId: string): Promise<number[]> {
    const rows = await this.prisma.votePass.findMany({
      where: { userId, electionId: null, revokedAt: null },
      orderBy: [{ voters: 'asc' }, { createdAt: 'asc' }],
      select: { voters: true },
    });
    return rows.map((r) => r.voters);
  }

  /**
   * Grants the pass a transaction paid for. Returns its size, or null when
   * the transaction is not a paid vote pass (or was refunded). Safe to call
   * again.
   */
  async grant(txn: PaidTransaction): Promise<VotePassSize | null> {
    if (!PAID.has(txn.status)) return null;
    const size =
      txn.priceIds.map(votePassForPrice).find((s) => s !== null) ?? null;
    if (size === null) return null;

    const userId = txn.userId ?? (await this.userForCustomer(txn.customerId));
    if (!userId) {
      this.logger.error(
        `Vote pass paid in ${txn.id} but no user to give it to`,
      );
      return null;
    }

    const pass = await this.prisma.votePass.upsert({
      where: { paddleTransactionId: txn.id },
      create: { paddleTransactionId: txn.id, userId, voters: size },
      update: {},
    });
    // A replayed payment event for a refunded pass: it stays revoked.
    return pass.revokedAt ? null : size;
  }

  /**
   * A one-time payment was refunded in full or charged back: the pass it
   * bought stops counting. Detached from its vote if it was used (refunds of
   * a used pass are rare, by hand, when a vote could not run). When the
   * refund arrives before the pass was granted, a revoked placeholder keeps
   * a late payment event from granting it.
   */
  async revoke(transactionId: string) {
    const now = new Date();
    const existing = await this.prisma.votePass.findUnique({
      where: { paddleTransactionId: transactionId },
      select: { id: true, electionId: true, revokedAt: true },
    });
    if (existing?.revokedAt) return;
    if (!existing) {
      await this.prisma.votePass.create({
        data: { paddleTransactionId: transactionId, voters: 0, revokedAt: now },
      });
      return;
    }
    await this.prisma.votePass.update({
      where: { id: existing.id },
      data: { revokedAt: now, electionId: null },
    });
    if (existing.electionId) {
      this.logger.warn(
        `Refunded vote pass ${existing.id} was detached from election ${existing.electionId}`,
      );
    }
  }

  /**
   * Called by the browser right after checkout, so the vote can be saved at
   * once instead of waiting for the webhook. Asks Paddle, never trusts the
   * browser about the payment.
   */
  async confirm(userId: string, transactionId: string) {
    const raw = await paddleGet<ApiTransaction>(
      `/transactions/${encodeURIComponent(transactionId)}`,
    );
    if (!raw?.id) throw new NotFoundException('Payment not found');

    const txn = fromApi(raw);
    const owner = txn.userId ?? (await this.userForCustomer(txn.customerId));
    if (owner !== userId) throw new NotFoundException('Payment not found');

    const size = await this.grant(txn);
    if (size === null) {
      // Not paid yet (or not a vote pass): the browser may ask again.
      throw new ForbiddenException({
        code: 'VOTE_PASS_NOT_PAID',
        message: 'This payment has not gone through yet.',
      });
    }
    return { voters: size, unused: await this.unused(userId) };
  }

  private async userForCustomer(customerId: string | null) {
    if (!customerId) return null;
    const row = await this.prisma.paddleCustomer.findUnique({
      where: { customerId },
      select: { userId: true },
    });
    return row?.userId ?? null;
  }
}

/** The fields a vote pass is granted from, out of a REST API transaction. */
export function fromApi(raw: ApiTransaction): PaidTransaction {
  return {
    id: String(raw.id),
    status: String(raw.status ?? ''),
    customerId: raw.customer_id ?? null,
    userId: raw.custom_data?.userId ?? null,
    priceIds: (raw.items ?? [])
      .map((item) => item?.price?.id ?? item?.price_id)
      .filter((id): id is string => Boolean(id)),
  };
}
