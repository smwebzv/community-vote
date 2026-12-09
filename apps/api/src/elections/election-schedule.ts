import { BadRequestException } from '@nestjs/common';
import { ElectionStatus } from 'generated/prisma/enums';

/**
 * Where an election is in its life, decided purely by its dates. The status
 * column is derived from this at write time and kept fresh by the scheduler,
 * so a client can never create a "live" vote that is really in the future.
 */
export function statusForDates(
  start: Date,
  end: Date,
  now: Date = new Date(),
): ElectionStatus {
  if (start > now) return ElectionStatus.DRAFT;
  if (end <= now) return ElectionStatus.CLOSED;
  return ElectionStatus.LIVE;
}

/** Both dates must be real and the vote must end after it starts. */
export function assertValidWindow(start: Date, end: Date) {
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new BadRequestException('Start and end date must be valid dates');
  }
  if (end <= start) {
    throw new BadRequestException('The end date must be after the start date');
  }
}
