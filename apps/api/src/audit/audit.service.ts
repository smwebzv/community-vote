import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

export type AuditAction =
  | 'election.created'
  | 'election.updated'
  | 'election.closed'
  | 'member.approved'
  | 'member.rejected'
  | 'member.promoted'
  | 'member.demoted'
  | 'members.invited'
  | 'ballot.drafted';

export type AuditEntry = {
  communityId: string;
  actorId: string;
  action: AuditAction;
  targetId?: string;
  /** Small and non-secret. Never put ballots or personal details here. */
  details?: Record<string, string | number | boolean | null>;
};

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Records an admin action. A failure to write the log must never undo or
   * block the action itself, so errors are logged and swallowed.
   */
  async record(entry: AuditEntry): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          communityId: entry.communityId,
          actorId: entry.actorId,
          action: entry.action,
          targetId: entry.targetId ?? null,
          details: entry.details ?? undefined,
        },
      });
    } catch (error) {
      this.logger.error(
        `Could not write audit log (${entry.action}): ${(error as Error).message}`,
      );
    }
  }

  /** How often someone did one thing since a moment, for daily limits. */
  countSince(actorId: string, action: AuditAction, since: Date) {
    return this.prisma.auditLog.count({
      where: { actorId, action, createdAt: { gte: since } },
    });
  }

  /** Newest first, with the actor's name for display. */
  async list(communityId: string, limit = 100) {
    const rows = await this.prisma.auditLog.findMany({
      where: { communityId },
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 500),
    });
    return this.withActorNames(rows);
  }

  /** What was done to one thing (an election...), oldest first. */
  async forTarget(communityId: string, targetId: string) {
    const rows = await this.prisma.auditLog.findMany({
      where: { communityId, targetId },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    return this.withActorNames(rows);
  }

  private async withActorNames(
    rows: {
      id: string;
      action: string;
      actorId: string;
      targetId: string | null;
      details: unknown;
      createdAt: Date;
    }[],
  ) {
    const actors = await this.prisma.user.findMany({
      where: { id: { in: [...new Set(rows.map((row) => row.actorId))] } },
      select: { id: true, name: true },
    });
    const names = new Map(actors.map((actor) => [actor.id, actor.name]));
    return rows.map((row) => ({
      id: row.id,
      action: row.action,
      actor: names.get(row.actorId) ?? 'Deleted account',
      targetId: row.targetId,
      details: row.details,
      createdAt: row.createdAt,
    }));
  }
}
