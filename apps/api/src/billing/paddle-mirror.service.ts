import { Injectable, Logger } from '@nestjs/common';
import { PackagePlans } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import { grantsAccess } from './access';
import { paddleSdk } from './paddle.client';
import { Interval, PLAN_RANK, PaidPlan, planForPrice } from './plans';

/** What we keep about a Paddle subscription, whichever way it reached us. */
export interface SubscriptionSnapshot {
  id: string;
  customerId: string;
  status: string;
  priceId: string;
  productId: string;
  interval: Interval | null;
  currentPeriodEnd: Date | null;
  scheduledChangeAction: string | null;
  scheduledChangeAt: Date | null;
  /** Paddle's updated_at. Used to ignore deliveries older than what we hold. */
  updatedAt: Date | null;
  /** Our user id, from the subscription's custom_data (set at checkout). */
  userId: string | null;
}

export interface CustomerSnapshot {
  id: string;
  email: string;
  /** Omit when we have no Paddle timestamp: existing data is then left alone. */
  updatedAt?: Date | null;
  userId?: string | null;
}

/** Structural shape shared by SDK subscription entities and webhook notifications. */
interface SdkSubscriptionLike {
  id: string;
  status: string;
  customerId: string;
  updatedAt?: string | null;
  items: { price?: { id: string; productId?: string } | null }[];
  billingCycle?: { interval?: string } | null;
  currentBillingPeriod?: { endsAt?: string } | null;
  scheduledChange?: { action: string; effectiveAt: string } | null;
  customData?: object | null;
}

const toDate = (value?: string | null) => (value ? new Date(value) : null);
const asInterval = (v?: string | null): Interval | null =>
  v === 'month' || v === 'year' ? v : null;
const userIdOf = (customData?: object | null): string | null => {
  const id = (customData as { userId?: unknown } | null | undefined)?.userId;
  return typeof id === 'string' && id ? id : null;
};

/** Of several items, the one that is one of our plans (else the first with a price). */
function pickItem<T extends { price?: { id: string } | null }>(items: T[]) {
  const priced = items.filter((i) => i.price?.id);
  return priced.find((i) => planForPrice(i.price!.id)) ?? priced[0];
}

export function snapshotFromSdk(sub: SdkSubscriptionLike): SubscriptionSnapshot {
  const item = pickItem(sub.items ?? []);
  return {
    id: sub.id,
    customerId: sub.customerId,
    status: sub.status,
    priceId: item?.price?.id ?? '',
    productId: item?.price?.productId ?? '',
    interval:
      asInterval(sub.billingCycle?.interval) ??
      planForPrice(item?.price?.id)?.interval ??
      null,
    currentPeriodEnd: toDate(sub.currentBillingPeriod?.endsAt),
    scheduledChangeAction: sub.scheduledChange?.action ?? null,
    scheduledChangeAt: toDate(sub.scheduledChange?.effectiveAt),
    updatedAt: toDate(sub.updatedAt),
    userId: userIdOf(sub.customData),
  };
}

/** Same thing from a raw Paddle REST response (snake_case). */
export function snapshotFromApi(sub: any): SubscriptionSnapshot {
  const item = pickItem<any>(sub.items ?? []);
  return {
    id: sub.id,
    customerId: sub.customer_id,
    status: sub.status,
    priceId: item?.price?.id ?? '',
    productId: item?.price?.product_id ?? '',
    interval:
      asInterval(sub.billing_cycle?.interval) ??
      planForPrice(item?.price?.id)?.interval ??
      null,
    currentPeriodEnd: toDate(sub.current_billing_period?.ends_at),
    scheduledChangeAction: sub.scheduled_change?.action ?? null,
    scheduledChangeAt: toDate(sub.scheduled_change?.effective_at),
    updatedAt: toDate(sub.updated_at),
    userId: userIdOf(sub.custom_data),
  };
}

const isUniqueViolation = (e: unknown) => (e as any)?.code === 'P2002';

/**
 * Keeps our database in step with Paddle. Every write here is idempotent
 * (keyed on the Paddle id) and never lets an older delivery overwrite newer
 * data, so duplicated and out-of-order webhooks are harmless.
 */
@Injectable()
export class PaddleMirrorService {
  private readonly logger = new Logger(PaddleMirrorService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ------------------------------------------------------------ customers ---

  /** Only link to a user that really exists; otherwise store the customer unlinked. */
  private async existingUserId(userId?: string | null) {
    if (!userId) return null;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    return user ? user.id : null;
  }

  /** Returns the user the customer belongs to (or null). */
  async upsertCustomer(snap: CustomerSnapshot): Promise<string | null> {
    const userId = await this.existingUserId(snap.userId);
    const stamp = snap.updatedAt ?? null;
    const data = {
      email: snap.email,
      ...(stamp ? { paddleUpdatedAt: stamp } : {}),
    };
    // Only overwrite when the incoming data is at least as new as what we hold.
    const fresher = stamp
      ? { OR: [{ paddleUpdatedAt: null }, { paddleUpdatedAt: { lte: stamp } }] }
      : { paddleUpdatedAt: null };

    const update = () =>
      this.prisma.paddleCustomer.updateMany({
        where: { customerId: snap.id, ...fresher },
        data,
      });

    const done = await update();
    if (done.count === 0) {
      const exists = await this.prisma.paddleCustomer.findUnique({
        where: { customerId: snap.id },
        select: { customerId: true },
      });
      if (!exists) {
        try {
          await this.prisma.paddleCustomer.create({
            data: { customerId: snap.id, ...data, userId },
          });
        } catch (e) {
          if (!isUniqueViolation(e)) throw e;
          await update(); // a parallel delivery created it first
        }
      }
    }

    // Linking is never undone and never depends on event order.
    if (userId) {
      await this.prisma.paddleCustomer.updateMany({
        where: { customerId: snap.id, userId: null },
        data: { userId },
      });
    }

    const row = await this.prisma.paddleCustomer.findUnique({
      where: { customerId: snap.id },
      select: { userId: true },
    });
    return row?.userId ?? null;
  }

  /** Reads the customer from Paddle and stores it (used when events arrive out of order). */
  async syncCustomerFromPaddle(customerId: string) {
    const customer = await paddleSdk().customers.get(customerId);
    return this.upsertCustomer({
      id: customer.id,
      email: customer.email,
      updatedAt: toDate(customer.updatedAt),
      userId: userIdOf(customer.customData),
    });
  }

  // -------------------------------------------------------- subscriptions ---

  async upsertSubscription(snap: SubscriptionSnapshot) {
    if (!snap.priceId) {
      // A subscription row cannot be stored without a price. Throwing makes
      // Paddle retry instead of silently losing the event.
      throw new Error(`Subscription ${snap.id} has no priced item`);
    }

    // subscription.* can arrive before customer.created: make sure the customer exists.
    let customer = await this.prisma.paddleCustomer.findUnique({
      where: { customerId: snap.customerId },
      select: { userId: true },
    });
    if (!customer) {
      await this.syncCustomerFromPaddle(snap.customerId);
      customer = await this.prisma.paddleCustomer.findUnique({
        where: { customerId: snap.customerId },
        select: { userId: true },
      });
    }

    // Checkout puts our user id into custom_data; use it to link a customer we could not link yet.
    let userId = customer?.userId ?? null;
    if (!userId && snap.userId) {
      const linked = await this.existingUserId(snap.userId);
      if (linked) {
        await this.prisma.paddleCustomer.updateMany({
          where: { customerId: snap.customerId, userId: null },
          data: { userId: linked },
        });
        userId = linked;
      }
    }

    const stamp = snap.updatedAt;
    const data = {
      customerId: snap.customerId,
      status: snap.status,
      priceId: snap.priceId,
      productId: snap.productId,
      interval: snap.interval,
      currentPeriodEnd: snap.currentPeriodEnd,
      scheduledChangeAction: snap.scheduledChangeAction,
      scheduledChangeAt: snap.scheduledChangeAt,
      paddleUpdatedAt: stamp,
    };
    const fresher = stamp
      ? { OR: [{ paddleUpdatedAt: null }, { paddleUpdatedAt: { lte: stamp } }] }
      : { paddleUpdatedAt: null };

    const update = () =>
      this.prisma.paddleSubscription.updateMany({
        where: { subscriptionId: snap.id, ...fresher },
        data,
      });

    const done = await update();
    if (done.count === 0) {
      const exists = await this.prisma.paddleSubscription.findUnique({
        where: { subscriptionId: snap.id },
        select: { subscriptionId: true },
      });
      if (!exists) {
        try {
          await this.prisma.paddleSubscription.create({
            data: { subscriptionId: snap.id, ...data },
          });
        } catch (e) {
          if (!isUniqueViolation(e)) throw e;
          await update();
        }
      } else {
        this.logger.log(`Subscription ${snap.id}: older event ignored`);
      }
    }

    if (userId) await this.recomputeEntitlement(userId);
    else this.logger.warn(`Subscription ${snap.id} is not linked to a user yet`);
  }

  /** Reads a subscription from Paddle and stores it. */
  async syncSubscriptionFromPaddle(subscriptionId: string) {
    const sub = await paddleSdk().subscriptions.get(subscriptionId);
    await this.upsertSubscription(snapshotFromSdk(sub as any));
  }

  /** For code that already holds a raw REST response (checkout, cancel, resume). */
  async applyApiSubscription(raw: any) {
    await this.upsertSubscription(snapshotFromApi(raw));
  }

  // ---------------------------------------------------------- entitlement ---

  /**
   * Works out the user's plan from ALL their mirrored subscriptions (not from
   * the last event), so old/replaced subscriptions and event order cannot
   * produce a wrong plan. Writes the per-user summary and User.packagePlan.
   */
  async recomputeEntitlement(userId: string) {
    const customers = await this.prisma.paddleCustomer.findMany({
      where: { userId },
      select: { customerId: true },
    });
    if (customers.length === 0) return;

    const rows = await this.prisma.paddleSubscription.findMany({
      where: { customerId: { in: customers.map((c) => c.customerId) } },
    });

    const known = rows
      .map((row) => ({ row, match: planForPrice(row.priceId) }))
      .filter(
        (e): e is typeof e & { match: NonNullable<typeof e.match> } => {
          if (!e.match && grantsAccess(e.row)) {
            this.logger.warn(
              `Subscription ${e.row.subscriptionId}: unknown price ${e.row.priceId}`,
            );
          }
          return Boolean(e.match);
        },
      );
    if (known.length === 0) return;

    const stamp = (r: { paddleUpdatedAt: Date | null; updatedAt: Date }) =>
      (r.paddleUpdatedAt ?? r.updatedAt).getTime();
    const newestFirst = (a: (typeof known)[number], b: (typeof known)[number]) =>
      stamp(b.row) - stamp(a.row);

    const granting = known.filter((e) => grantsAccess(e.row));
    granting.sort(
      (a, b) =>
        PLAN_RANK[b.match.plan] - PLAN_RANK[a.match.plan] || newestFirst(a, b),
    );
    const shown = granting[0] ?? [...known].sort(newestFirst)[0];

    const plan: PaidPlan = shown.match.plan;
    const data = {
      paddleCustomerId: shown.row.customerId,
      paddleSubscriptionId: shown.row.subscriptionId,
      plan: plan as PackagePlans,
      interval: shown.row.interval ?? shown.match.interval,
      status: shown.row.status,
      currentPeriodEnd: shown.row.currentPeriodEnd,
      cancelAtPeriodEnd: shown.row.scheduledChangeAction === 'cancel',
    };

    await this.prisma.$transaction([
      this.prisma.subscription.upsert({
        where: { userId },
        create: { userId, ...data },
        update: data,
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          packagePlan: granting[0] ? (plan as PackagePlans) : PackagePlans.FREE,
        },
      }),
    ]);
  }
}
