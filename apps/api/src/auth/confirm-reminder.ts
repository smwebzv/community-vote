const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Wait this long after sign-up before the check-in. */
export const CONFIRM_REMINDER_AFTER_MS = DAY;
/** Do not nudge accounts older than this (one email, then stop). */
export const CONFIRM_REMINDER_UNTIL_MS = 14 * DAY;

/**
 * One reminder, about a day after sign-up. The original confirmation mail
 * already went out; a second check-in is enough. More than that is nagging.
 */
export function confirmReminderWindow(now: Date) {
  return {
    createdBefore: new Date(now.getTime() - CONFIRM_REMINDER_AFTER_MS),
    createdAfter: new Date(now.getTime() - CONFIRM_REMINDER_UNTIL_MS),
  };
}
