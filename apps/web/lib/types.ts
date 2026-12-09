import type {
  ElectionStatus,
  ResultCandidate,
  Turnout,
  VoterRole,
  VoterStatus,
} from "@community-vote/shared";

// What the API shares with the site is defined once, in packages/shared, and
// re-exported here so imports from "@/lib/types" keep working.
export type {
  ElectionRecord,
  ElectionStatus,
  Turnout,
  VoterStatus,
} from "@community-vote/shared";
export type UserRole = VoterRole;
/** One option's count in a closed vote. */
export type RecordCandidate = ResultCandidate;

export type Voter = {
  id: string;
  name: string;
  email: string;
  status: VoterStatus;
  registeredAt: string;
  hasVoted: boolean;
  lastLogin?: string;
};

export type Candidate = {
  id: string;
  electionId: string;
  name: string;
  photoUrl?: string;
  shortBio?: string;
  whyElectMe?: string;
  votes: Vote[];
};

export type ElectionsResult =
  | { ok: true; elections: Election[] }
  | { ok: false; error: string };

export type BallotQuestion = {
  id: string;
  title: string;
  candidates: Candidate[];
};

export type Election = {
  id: string;
  title: string;
  description: string | null;
  status: ElectionStatus;
  startDate: string;
  endDate: string;
  questions?: BallotQuestion[];
  candidates: Candidate[];
  /** True when the caller already voted. What they chose is not stored. */
  hasVoted: boolean;
  votedAt?: string | null;
  resultsToken?: string | null;
  turnout?: Turnout;
};

/** One anonymous ballot answer: it names no voter and carries no time. */
export type Vote = {
  id: string;
  electionId: string;
  questionId?: string;
  candidateId: string;
};
