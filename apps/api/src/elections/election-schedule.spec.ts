import { BadRequestException } from '@nestjs/common';
import { ElectionStatus } from 'generated/prisma/enums';
import { assertValidWindow, statusForDates } from './election-schedule';

describe('election schedule', () => {
  const now = new Date('2026-11-12T10:00:00Z');
  const at = (iso: string) => new Date(iso);

  it('is DRAFT before the start', () => {
    expect(
      statusForDates(at('2026-11-13T09:00:00Z'), at('2026-11-20T09:00:00Z'), now),
    ).toBe(ElectionStatus.DRAFT);
  });

  it('is LIVE between start and end, and at the start instant', () => {
    expect(
      statusForDates(at('2026-11-12T10:00:00Z'), at('2026-11-20T09:00:00Z'), now),
    ).toBe(ElectionStatus.LIVE);
  });

  it('is CLOSED at and after the end instant', () => {
    expect(
      statusForDates(at('2026-11-01T09:00:00Z'), at('2026-11-12T10:00:00Z'), now),
    ).toBe(ElectionStatus.CLOSED);
  });

  it('rejects an end that is not after the start', () => {
    expect(() =>
      assertValidWindow(at('2026-11-12T10:00:00Z'), at('2026-11-12T10:00:00Z')),
    ).toThrow(BadRequestException);
    expect(() =>
      assertValidWindow(at('2026-11-12T10:00:00Z'), at('2026-11-11T10:00:00Z')),
    ).toThrow(BadRequestException);
  });

  it('rejects invalid dates and accepts a proper window', () => {
    expect(() =>
      assertValidWindow(new Date('nope'), at('2026-11-11T10:00:00Z')),
    ).toThrow(BadRequestException);
    expect(() =>
      assertValidWindow(at('2026-11-12T10:00:00Z'), at('2026-11-13T10:00:00Z')),
    ).not.toThrow();
  });
});
