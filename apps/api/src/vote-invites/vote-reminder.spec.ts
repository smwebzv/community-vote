import { dueReminder } from './vote-reminder';

const at = (iso: string) => new Date(iso);

describe('dueReminder', () => {
  const start = at('2026-11-01T00:00:00Z');
  const end = at('2026-11-08T00:00:00Z');

  it('stays quiet before the halfway point', () => {
    expect(dueReminder(start, end, at('2026-11-03T00:00:00Z'))).toBeNull();
  });

  it('sends the halfway note once the vote is half over', () => {
    expect(dueReminder(start, end, at('2026-11-04T12:00:00Z'))).toBe('mid');
  });

  it('sends the last-day note 24 hours before the end', () => {
    expect(dueReminder(start, end, at('2026-11-07T00:00:00Z'))).toBe('final');
  });

  it('sends one note for a vote shorter than two days', () => {
    const shortEnd = at('2026-11-02T00:00:00Z');
    expect(dueReminder(start, shortEnd, at('2026-11-01T12:00:00Z'))).toBe(
      'mid',
    );
    expect(dueReminder(start, shortEnd, at('2026-11-01T06:00:00Z'))).toBeNull();
  });

  it('stays quiet in the last hour and after the vote closes', () => {
    expect(dueReminder(start, end, at('2026-11-07T23:30:00Z'))).toBeNull();
    expect(dueReminder(start, end, end)).toBeNull();
  });
});
