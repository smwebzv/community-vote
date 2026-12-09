import { ElectionStatus } from 'generated/prisma/enums';

type CountedOption = { votes: unknown[] };
type Ballot = {
  status: string;
  candidates?: CountedOption[];
  questions?: { candidates?: CountedOption[] }[];
};

/**
 * While a vote is open nobody, admins included, may see how it is going:
 * only how many people voted (turnout, which comes from receipts). Every
 * option's ballots are emptied until the election is CLOSED. The shape stays
 * the same (`votes: []`) so clients that count `votes.length` keep working.
 */
export function sealOpenTally<E extends Ballot>(election: E): E {
  if (election.status === ElectionStatus.CLOSED) return election;
  const seal = <C extends CountedOption>(options?: C[]) =>
    options?.map((option) => ({ ...option, votes: [] }));
  return {
    ...election,
    ...(election.candidates ? { candidates: seal(election.candidates) } : {}),
    ...(election.questions
      ? {
          questions: election.questions.map((question) => ({
            ...question,
            ...(question.candidates
              ? { candidates: seal(question.candidates) }
              : {}),
          })),
        }
      : {}),
  };
}
