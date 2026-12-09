import {
  CONFIRM_REMINDER_AFTER_MS,
  CONFIRM_REMINDER_UNTIL_MS,
  confirmReminderWindow,
} from './confirm-reminder';

describe('confirmReminderWindow', () => {
  const now = new Date('2026-11-18T12:00:00Z');

  it('opens a day after sign-up and closes after two weeks', () => {
    const { createdBefore, createdAfter } = confirmReminderWindow(now);
    expect(now.getTime() - createdBefore.getTime()).toBe(
      CONFIRM_REMINDER_AFTER_MS,
    );
    expect(now.getTime() - createdAfter.getTime()).toBe(
      CONFIRM_REMINDER_UNTIL_MS,
    );
  });
});
