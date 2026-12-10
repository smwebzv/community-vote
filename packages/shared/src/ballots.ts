// Casting a vote, from the app or with the personal link from the email.

/** One answer on a ballot of several questions. */
export type BallotAnswer = {
  questionId: string;
  candidateId: string;
};

/**
 * POST /vote: a member's ballot. `candidateId` on a single-question ballot,
 * otherwise one answer per question.
 */
export type SubmitVoteBody = {
  electionId: string;
  communityId: string;
  candidateId?: string;
  answers?: BallotAnswer[];
};

/** POST /vote-invites/:token/vote: a ballot cast with the personal link. */
export type CastInviteVoteBody = {
  candidateId?: string;
  answers?: BallotAnswer[];
};

/** Where a personal vote link stands. */
export type InviteState =
  | "invalid"
  | "ready"
  | "voted"
  | "expired"
  | "not_started";

/** An option on the personal-link ballot. */
export type InviteCandidate = {
  id: string;
  name: string;
  shortBio: string | null;
  whyElectMe: string | null;
  photoUrl: string | null;
};

export type InviteQuestion = {
  id: string;
  title: string;
  candidates: InviteCandidate[];
};

/**
 * GET /vote-invites/:token: the personal ballot. Only "ready" carries the
 * options; "invalid" carries nothing else.
 */
export type InviteBallot = {
  state: InviteState;
  voterName?: string;
  communityTitle?: string;
  election?: {
    title: string;
    description: string | null;
    startDate: string | null;
    endDate: string | null;
  };
  candidates?: InviteCandidate[];
  questions?: InviteQuestion[];
};

/**
 * POST /admin/communities/:id/elections/draft: the ballot AI made from a
 * description. No questions when there was nothing to vote on in it; `days`
 * is null when the description named none of the form's lengths.
 */
export type BallotDraft = {
  questions: { title: string; answers: string[] }[];
  days: 1 | 3 | 7 | 14 | null;
};
