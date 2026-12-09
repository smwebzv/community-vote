/**
 * Does a Paddle subscription currently grant paid access?
 *
 * Rules (change them here, nowhere else):
 *  - active, trialing -> access.
 *  - past_due         -> access (grace period: Paddle is still retrying the
 *                        payment; Paddle moves it to canceled if that fails).
 *  - paused, canceled -> no access.
 *  - A SCHEDULED change (cancel / pause) never revokes access by itself. The
 *    customer paid for the current period, so access ends when Paddle actually
 *    flips the status, not when the cancellation is merely scheduled.
 */
export const ACCESS_GRANTING_STATUSES: readonly string[] = [
  'active',
  'trialing',
  'past_due',
];

export interface AccessSubject {
  status: string;
  /** Accepted so callers can pass the whole row; deliberately ignored. */
  scheduledChangeAction?: string | null;
}

export function grantsAccess(sub?: AccessSubject | null): boolean {
  return Boolean(sub && ACCESS_GRANTING_STATUSES.includes(sub.status));
}
