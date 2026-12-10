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

/** The ballot AI has written so far in the chat that sets up a vote. */
export type ChatBallot = {
  questions: { title: string; answers: string[] }[];
  /** How long voting stays open, from when the vote is created. */
  days: number;
};

/** POST /admin/communities/:id/elections/chat: AI's next answer. */
export type VoteChatReply = {
  reply: string;
  /** Short answers the admin can tap instead of typing; at most four. */
  choices: string[];
  /** Null while there is nothing to vote on yet. */
  ballot: ChatBallot | null;
};

/** The conversation so far, sent along with every message. */
export type VoteChatMessage =
  | { role: "user"; text: string }
  | ({ role: "assistant" } & VoteChatReply);
