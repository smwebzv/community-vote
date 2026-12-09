export const ElectionErrorCodes = {
  ELECTION_NOT_FOUND: 'ELECTION_NOT_FOUND',
} as const;

export const ElectionErrors = {
  ELECTION_NOT_FOUND: {
    code: ElectionErrorCodes.ELECTION_NOT_FOUND,
    message: 'Election with this ID doesn`t exist!',
  },
} as const;