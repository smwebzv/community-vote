// Values both sides use. The API's Prisma enums are checked against these in
// apps/api/src/common/shared-contract.ts, so the schema cannot drift from them.

/** A member's standing in a community. */
export type VoterStatus = "PENDING" | "APPROVED" | "REJECTED";

/** A member's role in a community. */
export type VoterRole = "VOTER" | "ADMIN";

/** A vote being prepared, open, or finished. */
export type ElectionStatus = "DRAFT" | "LIVE" | "CLOSED";

/** The account's plan. */
export type PackagePlan = "FREE" | "PRO" | "BUSINESS";

/** The plans paid for through Paddle. */
export type PaidPlan = Exclude<PackagePlan, "FREE">;

export type BillingInterval = "month" | "year";

/** A vote paid for once, by how many voters it may have. */
export type VotePassSize = 50 | 250;

export type PaddleEnvironment = "sandbox" | "production";

/** The site's languages. Emails go out in the member's. */
export type Locale = "en" | "el";

/**
 * Letters typed before the sign-up community search asks the API. Both sides
 * declare their number with this type, so changing one alone fails to build.
 */
export type CommunitySearchMin = 3;
