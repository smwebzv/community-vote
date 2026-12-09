import type {
  BillingInterval,
  PaidPlan,
  VotePassSize,
} from '@community-vote/shared';
import { paddleEnvValue } from './paddle.client';

export type { PaidPlan, VotePassSize };
export type Interval = BillingInterval;

/** Env var holding the Paddle price id of each plan and billing interval. */
export const PRICE_ENV: Record<PaidPlan, Record<Interval, string>> = {
  PRO: { month: 'PADDLE_PRICE_PRO', year: 'PADDLE_PRICE_PRO_YEARLY' },
  BUSINESS: {
    month: 'PADDLE_PRICE_BUSINESS',
    year: 'PADDLE_PRICE_BUSINESS_YEARLY',
  },
};

export function priceIdFromEnv(plan: PaidPlan, interval: Interval) {
  return paddleEnvValue(PRICE_ENV[plan][interval]);
}

/** Higher number = bigger plan. Used when a user somehow has several paid subscriptions. */
export const PLAN_RANK: Record<PaidPlan, number> = { PRO: 1, BUSINESS: 2 };

/** Which plan (and billing interval) a Paddle price id belongs to. */
export function planForPrice(
  priceId?: string | null,
): { plan: PaidPlan; interval: Interval } | null {
  if (!priceId) return null;
  for (const plan of Object.keys(PRICE_ENV) as PaidPlan[]) {
    for (const interval of ['month', 'year'] as Interval[]) {
      if (priceIdFromEnv(plan, interval) === priceId) {
        return { plan, interval };
      }
    }
  }
  return null;
}

/**
 * One vote paid for once, by how many voters it may have. Each size is a
 * one-time (non-recurring) Paddle price.
 */
export const VOTE_PASS_SIZES = [
  50, 250,
] as const satisfies readonly VotePassSize[];

const VOTE_PASS_PRICE_ENV: Record<VotePassSize, string> = {
  50: 'PADDLE_PRICE_VOTE_50',
  250: 'PADDLE_PRICE_VOTE_250',
};

export function votePassPriceId(size: VotePassSize) {
  return paddleEnvValue(VOTE_PASS_PRICE_ENV[size]);
}

/** Which vote-pass size a Paddle price id is, if it is one. */
export function votePassForPrice(priceId?: string | null): VotePassSize | null {
  if (!priceId) return null;
  return (
    VOTE_PASS_SIZES.find((size) => votePassPriceId(size) === priceId) ?? null
  );
}

/** The smallest vote pass that fits this many voters, or null when none does. */
export function votePassFor(voters: number): VotePassSize | null {
  return VOTE_PASS_SIZES.find((size) => size >= voters) ?? null;
}
