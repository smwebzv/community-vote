export type ReminderKind = 'mid' | 'final';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** Two reminders only when they fall at least this far apart. */
const GAP = 12 * HOUR;

/**
 * Which reminder is due for a vote that is open right now.
 * Halfway through, then again 24 hours before the end, when that second
 * moment is at least 12 hours after the first. A shorter vote gets one email.
 * Nothing goes out in the last hour.
 */
export function dueReminder(
  start: Date,
  end: Date,
  now: Date,
): ReminderKind | null {
  const startMs = start.getTime();
  const endMs = end.getTime();
  const nowMs = now.getTime();
  if (!(endMs > startMs) || nowMs < startMs || nowMs >= endMs) return null;
  if (endMs - nowMs < HOUR) return null;

  const mid = startMs + (endMs - startMs) / 2;
  const dayBefore = endMs - DAY;
  const finalIsSeparate = dayBefore - mid >= GAP;

  if (finalIsSeparate && nowMs >= dayBefore) return 'final';
  if (nowMs >= mid) return 'mid';
  return null;
}
