// Counts of closed votes: nothing in them says how anyone voted.

/** Members who voted, of those who could. */
export type Turnout = {
  eligible: number;
  voted: number;
  percent: number;
};

/** One option's count in a closed vote. */
export type ResultCandidate = {
  id: string;
  name: string;
  voteCount: number;
  percentage: number;
};

/** One question of a closed vote, with its counts. */
export type ResultQuestion = {
  id: string;
  title: string;
  totalVotes: number;
  candidates: ResultCandidate[];
};

/** GET /results/:token: the public results page of a closed vote. */
export type PublicResults = {
  title: string;
  description: string | null;
  communityTitle: string;
  endDate: string | null;
  totalVotes: number;
  turnout?: Turnout;
  questions: ResultQuestion[];
};

/**
 * GET /admin/communities/:communityId/elections/:id/record: the printable
 * record of a closed vote, for the board's files.
 */
export type ElectionRecord = {
  community: { id: string; title: string };
  election: {
    id: string;
    title: string;
    description: string | null;
    startDate: string | null;
    endDate: string | null;
    createdAt: string;
    /** Null for votes closed before the end moment was kept. */
    closedAt: string | null;
  };
  questions: ResultQuestion[];
  turnout?: Turnout;
  /** False when `turnout.eligible` is today's member count, not the one at closing. */
  eligibleAtClose: boolean;
  resultsToken: string | null;
  events: { id: string; action: string; actor: string; createdAt: string }[];
  generatedAt: string;
};
