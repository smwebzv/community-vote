import type { RecordCopy } from "@/lib/i18n/record";
import { fill } from "@/lib/i18n/ui";
import type { ElectionRecord, RecordCandidate } from "@/lib/types";

/** How voting ended, in words: early by an admin, by an admin, or on schedule. */
export function closingLine(
  record: ElectionRecord,
  copy: RecordCopy,
): string {
  const closedByAdmin = [...record.events]
    .reverse()
    .find((event) => event.action === "election.closed");
  if (!closedByAdmin) return copy.closedAuto;
  const end = record.election.endDate
    ? new Date(record.election.endDate).getTime()
    : NaN;
  const closedAt = new Date(
    record.election.closedAt ?? closedByAdmin.createdAt,
  ).getTime();
  const early = Number.isFinite(end) && closedAt < end;
  return fill(early ? copy.closedEarlyBy : copy.closedBy, {
    name: closedByAdmin.actor,
  });
}

/** The option with the most votes, or null on a tie or when nobody voted. */
export function leader(candidates: RecordCandidate[]): string | null {
  const top = Math.max(0, ...candidates.map((c) => c.voteCount));
  if (top === 0) return null;
  const leaders = candidates.filter((c) => c.voteCount === top);
  return leaders.length === 1 ? leaders[0].id : null;
}
