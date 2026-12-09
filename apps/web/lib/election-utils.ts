import type { ResultCandidate } from "@community-vote/shared";
import type { Election, ElectionStatus } from "@/lib/types";

export type { ResultCandidate };

export function toResultCandidates(election: Election): {
  totalVotes: number;
  candidates: ResultCandidate[];
} {
  const totalVotes = election.candidates.reduce(
    (sum, candidate) => sum + (candidate.votes?.length || 0),
    0,
  );

  const candidates = election.candidates.map((candidate) => {
    const voteCount = candidate.votes?.length || 0;
    return {
      id: candidate.id,
      name: candidate.name,
      voteCount,
      percentage: totalVotes ? Math.round((voteCount / totalVotes) * 100) : 0,
    };
  });

  return { totalVotes, candidates };
}

/** One result block per question. A ballot with no questions is a single block. */
export function resultSections(election: Election) {
  const groups = election.questions?.length
    ? election.questions
    : [{ id: election.id, title: election.title, candidates: election.candidates }];

  return groups.map((question) => ({
    id: question.id,
    title: question.title,
    ...toResultCandidates({ ...election, candidates: question.candidates ?? [] }),
  }));
}

export function getCandidateName(
  election: Election,
  candidateId?: string,
): string {
  if (!candidateId) return "—";
  return (
    election.candidates.find((c) => c.id === candidateId)?.name ?? candidateId
  );
}

export function statusLabel(status: ElectionStatus): string {
  const labels: Record<ElectionStatus, string> = {
    DRAFT: "Upcoming",
    LIVE: "Live",
    CLOSED: "Completed",
  };
  return labels[status];
}

export function statusTone(
  status: ElectionStatus,
): "default" | "green" | "yellow" | "red" | "dark" | "accent" {
  const tones: Record<
    ElectionStatus,
    "default" | "green" | "yellow" | "red" | "dark" | "accent"
  > = {
    DRAFT: "default",
    LIVE: "green",
    CLOSED: "accent",
  };
  return tones[status];
}

export function sortElections(list: Election[]): Election[] {
  const order: Record<ElectionStatus, number> = {
    LIVE: 0,
    DRAFT: 1,
    CLOSED: 2,
  };
  return [...list].sort(
    (a, b) =>
      order[a.status] - order[b.status] ||
      b.startDate.localeCompare(a.startDate),
  );
}

export type ElectionPhase = "upcoming" | "open" | "closed";

/**
 * Where an election really is right now. The stored status can lag a minute
 * behind the clock (a scheduler flips it), so the dates win: a vote that has
 * passed its end is closed even if the row still says LIVE.
 */
export function electionPhase(
  election: Pick<Election, "status" | "startDate" | "endDate">,
  now: number = Date.now(),
): ElectionPhase {
  const end = Date.parse(election.endDate);
  const start = Date.parse(election.startDate);
  if (election.status === "CLOSED") return "closed";
  if (!Number.isNaN(end) && end <= now) return "closed";
  if (election.status === "DRAFT") return "upcoming";
  if (!Number.isNaN(start) && start > now) return "upcoming";
  return "open";
}
