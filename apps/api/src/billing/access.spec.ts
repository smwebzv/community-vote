import { grantsAccess } from './access';

describe('grantsAccess', () => {
  it.each(['active', 'trialing'])('grants access while %s', (status) => {
    expect(grantsAccess({ status })).toBe(true);
  });

  it('keeps access during the past_due grace period', () => {
    expect(grantsAccess({ status: 'past_due' })).toBe(true);
  });

  it.each(['canceled', 'paused'])('revokes access when %s', (status) => {
    expect(grantsAccess({ status })).toBe(false);
  });

  it('does not revoke access just because a cancel or pause is scheduled', () => {
    expect(
      grantsAccess({ status: 'active', scheduledChangeAction: 'cancel' }),
    ).toBe(true);
    expect(
      grantsAccess({ status: 'active', scheduledChangeAction: 'pause' }),
    ).toBe(true);
    expect(
      grantsAccess({ status: 'trialing', scheduledChangeAction: 'cancel' }),
    ).toBe(true);
  });

  it('a canceled subscription stays canceled whatever is scheduled', () => {
    expect(
      grantsAccess({ status: 'canceled', scheduledChangeAction: 'resume' }),
    ).toBe(false);
  });

  it('grants nothing without a subscription', () => {
    expect(grantsAccess(null)).toBe(false);
    expect(grantsAccess(undefined)).toBe(false);
  });
});
