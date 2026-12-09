import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { SubmitVoteDto } from './dto/submit-vote.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ElectionStatus } from 'generated/prisma/enums';
import { VoteErrors } from './constants/vote.errors';
import { throwAppException } from 'src/common/exceptions/app-error';

type Answer = { questionId: string; candidateId: string };

@Injectable()
export class VoteService {
  private readonly logger = new Logger(VoteService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Casts a whole ballot. The ballot is anonymous by construction: a
   * VoteReceipt says THAT the member voted, the Vote rows say WHAT was chosen,
   * and no column joins the two. Both are written in one transaction.
   */
  async submitVote(submitVote: SubmitVoteDto, userId: string) {
    const user = await this.prisma.communityMembers.findFirst({
      where: { memberId: userId, communityId: submitVote.communityId },
    });

    if (!user) {
      throwAppException(NotFoundException, VoteErrors.USER_NOT_FOUND);
    }

    if (user.memberStatus !== 'APPROVED') {
      throwAppException(ForbiddenException, VoteErrors.USER_NOT_AUTHORIZED);
    }

    const election = await this.prisma.election.findUnique({
      where: { id: submitVote.electionId },
    });

    // Membership was checked against the community the client named, so the
    // election must belong to that same community. Otherwise anyone could
    // create their own community and vote in someone else's election.
    if (!election || election.communityId !== submitVote.communityId) {
      throwAppException(NotFoundException, VoteErrors.ELECTION_NOT_FOUND);
    }

    if (!election.startDate || !election.endDate) {
      throwAppException(BadRequestException, VoteErrors.ELECTION_DATES_MISSING);
    }

    const now = new Date();
    if (election.startDate > now || election.endDate < now) {
      throwAppException(
        BadRequestException,
        VoteErrors.ELECTION_NOT_ACTIVE_BY_DATE,
      );
    }

    if (election.status !== ElectionStatus.LIVE) {
      throwAppException(
        BadRequestException,
        VoteErrors.ELECTION_NOT_ACTIVE_BY_STATUS,
      );
    }

    const already = await this.prisma.voteReceipt.findUnique({
      where: {
        voterId_electionId: {
          voterId: userId,
          electionId: submitVote.electionId,
        },
      },
    });
    if (already) {
      throwAppException(ConflictException, VoteErrors.VOTE_ALREADY_CAST);
    }

    if (submitVote.answers?.length) {
      return this.record(submitVote.electionId, userId, submitVote.answers);
    }

    if (!submitVote.candidateId) {
      throwAppException(BadRequestException, VoteErrors.CANDIDATE_NOT_FOUND);
    }

    const candidate = await this.prisma.candidate.findUnique({
      where: { id: submitVote.candidateId },
    });

    if (!candidate) {
      throwAppException(NotFoundException, VoteErrors.CANDIDATE_NOT_FOUND);
    }

    if (
      candidate.electionId !== submitVote.electionId ||
      !candidate.questionId
    ) {
      throwAppException(
        BadRequestException,
        VoteErrors.CANDIDATE_ELECTION_MISMATCH,
      );
    }

    return this.record(submitVote.electionId, userId, [
      { questionId: candidate.questionId, candidateId: submitVote.candidateId },
    ]);
  }

  /** Writes every answer in one go. A partial ballot is never stored. */
  private async record(
    electionId: string,
    userId: string,
    answers: Answer[],
  ) {
    const questions = await this.prisma.question.findMany({
      where: { electionId },
      include: { candidates: { select: { id: true } } },
    });

    const chosen = new Map(
      answers.map((answer) => [answer.questionId, answer.candidateId]),
    );
    if (
      questions.length === 0 ||
      chosen.size !== answers.length ||
      chosen.size !== questions.length
    ) {
      throwAppException(BadRequestException, VoteErrors.CANDIDATE_NOT_FOUND);
    }

    for (const question of questions) {
      const candidateId = chosen.get(question.id);
      if (
        !candidateId ||
        !question.candidates.some((c) => c.id === candidateId)
      ) {
        throwAppException(
          BadRequestException,
          VoteErrors.CANDIDATE_ELECTION_MISMATCH,
        );
      }
    }

    try {
      await this.prisma.$transaction(async (tx) => {
        // Waits for a scrub of this election, so the two never interleave.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${'ballots:' + electionId}))`;
        // The unique (voterId, electionId) receipt is what makes "one vote per
        // member" hold even when two requests race.
        await tx.voteReceipt.create({ data: { voterId: userId, electionId } });
        await tx.vote.createMany({
          data: questions.map((question) => ({
            electionId,
            questionId: question.id,
            candidateId: chosen.get(question.id)!,
          })),
        });
      });
    } catch (error) {
      if ((error as { code?: string })?.code === 'P2002') {
        throwAppException(ConflictException, VoteErrors.VOTE_ALREADY_CAST);
      }
      this.logger.error(
        `Vote submission failed for election ${electionId}: ${(error as Error).message}`,
      );
      throwAppException(BadRequestException, VoteErrors.VOTE_SUBMISSION_FAILED);
    }

    return { recorded: true };
  }
}
