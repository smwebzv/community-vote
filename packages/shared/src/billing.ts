import type {
  BillingInterval,
  PackagePlan,
  PaddleEnvironment,
  VotePassSize,
} from "./values";

/** GET /billing/me: the account's plan and what it can buy. */
export type BillingInfo = {
  configured: boolean;
  environment: PaddleEnvironment | null;
  clientToken: string | null;
  plan: PackagePlan;
  /** Paddle's subscription status, or "none". */
  status: string;
  interval: BillingInterval | null;
  renewsAt: string | null;
  cancelAtPeriodEnd: boolean;
  hasSubscription: boolean;
  /** Unused votes paid once: how many voters each may have. */
  votePasses?: number[];
  /** Paddle price ids of a vote paid once; null while not set up. */
  votePassPrices?: Record<VotePassSize, string | null>;
};
