export const VoteErrorCodes = {
  USER_NOT_FOUND: 'VOTE_USER_NOT_FOUND',
  USER_NOT_AUTHORIZED: 'VOTE_USER_NOT_AUTHORIZED',
  ELECTION_NOT_FOUND: 'VOTE_ELECTION_NOT_FOUND',
  ELECTION_DATES_MISSING: 'VOTE_ELECTION_DATES_MISSING',
  ELECTION_NOT_ACTIVE_BY_DATE: 'VOTE_ELECTION_NOT_ACTIVE_BY_DATE',
  ELECTION_NOT_ACTIVE_BY_STATUS: 'VOTE_ELECTION_NOT_ACTIVE_BY_STATUS',
  CANDIDATE_NOT_FOUND: 'VOTE_CANDIDATE_NOT_FOUND',
  CANDIDATE_ELECTION_MISMATCH: 'VOTE_CANDIDATE_ELECTION_MISMATCH',
  VOTE_ALREADY_CAST: 'VOTE_ALREADY_CAST',
  VOTE_SUBMISSION_FAILED: 'VOTE_SUBMISSION_FAILED',
} as const;

export const VoteErrors = {
  USER_NOT_FOUND: {
    code: VoteErrorCodes.USER_NOT_FOUND,
    message: 'User with this ID doesn`t exist!',
  },
  USER_NOT_AUTHORIZED: {
    code: VoteErrorCodes.USER_NOT_AUTHORIZED,
    message:
      'You are not authorised to vote, please contact your Administrator!',
  },
  ELECTION_NOT_FOUND: {
    code: VoteErrorCodes.ELECTION_NOT_FOUND,
    message: 'Election with this ID does not exist!',
  },
  ELECTION_DATES_MISSING: {
    code: VoteErrorCodes.ELECTION_DATES_MISSING,
    message: 'Election dates are missing!',
  },
  ELECTION_NOT_ACTIVE_BY_DATE: {
    code: VoteErrorCodes.ELECTION_NOT_ACTIVE_BY_DATE,
    message: 'This vote has not started yet or has already ended.',
  },
  ELECTION_NOT_ACTIVE_BY_STATUS: {
    code: VoteErrorCodes.ELECTION_NOT_ACTIVE_BY_STATUS,
    message: 'This vote is not open for voting.',
  },
  CANDIDATE_NOT_FOUND: {
    code: VoteErrorCodes.CANDIDATE_NOT_FOUND,
    message: 'The Candidate with this ID does not exists!',
  },
  CANDIDATE_ELECTION_MISMATCH: {
    code: VoteErrorCodes.CANDIDATE_ELECTION_MISMATCH,
    message: 'Candidate does not belong to this election',
  },
  VOTE_ALREADY_CAST: {
    code: VoteErrorCodes.VOTE_ALREADY_CAST,
    message: 'User has already voted in this election!',
  },
  VOTE_SUBMISSION_FAILED: {
    code: VoteErrorCodes.VOTE_SUBMISSION_FAILED,
    message: 'Failed to submit vote, please try again!',
  },
} as const;
