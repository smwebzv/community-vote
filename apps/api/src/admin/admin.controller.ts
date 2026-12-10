import type {
  BallotDraft,
  ElectionRecord,
  Sendable,
} from '@community-vote/shared';
import { AdminService } from './admin.service';
import { BallotDraftService } from './ballot-draft.service';
import {
  Controller,
  Post,
  Body,
  UseGuards,
  Put,
  Get,
  Delete,
  Param,
} from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import { BallotDraftDto } from './dto/ballot-draft';
import { AddElectionDto } from './dto/election-create';
import { UpdateUserStatus } from './dto/user-status';
import { InviteMembersDto } from './dto/invite-members';

import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { VoterRole } from '../../generated/prisma/enums';

@Controller('admin')
@UseGuards(RolesGuard)
@Roles(VoterRole.ADMIN)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly audit: AuditService,
    private readonly ballotDraft: BallotDraftService,
  ) {}

  @Post('communities/:communityId/elections')
  async addElection(
    @Param('communityId') communityId: string,
    @Body() addElectionDto: AddElectionDto,
    @CurrentUser('id') adminId: string,
  ) {
    const election = await this.adminService.addElection(
      addElectionDto,
      communityId,
      adminId,
    );
    return { message: 'Election added successfully', election };
  }

  /** Turns a description into questions and answers. Creates nothing. */
  @Post('communities/:communityId/elections/draft')
  async draftBallot(
    @Param('communityId') communityId: string,
    @Body() dto: BallotDraftDto,
    @CurrentUser('id') adminId: string,
  ): Promise<BallotDraft> {
    return this.ballotDraft.draft(dto.description, communityId, adminId);
  }

  @Put('communities/:communityId/election/:id')
  async updateElection(
    @Param('communityId') communityId: string,
    @Body() addElectionDto: AddElectionDto,
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
  ) {
    const election = await this.adminService.updateElection(
      addElectionDto,
      id,
      communityId,
      adminId,
    );
    return { message: 'Election updated successfully', election };
  }

  @Post('communities/:communityId/invite')
  async inviteMembers(
    @Param('communityId') communityId: string,
    @Body() dto: InviteMembersDto,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.inviteMembers(communityId, adminId, dto.emails);
  }

  @Get('communities/get-all-community-members')
  async getAllCommunityMembersByAdminId(@CurrentUser('id') adminId: string) {
    return this.adminService.getAllCommunityMembersByAdminId(adminId);
  }

  /** Who has voted and when. Never which option: ballots carry no voter. */
  @Get('communities/:communityId/elections/voters')
  async getAllElectionsWithVotes(@Param('communityId') communityId: string) {
    return this.adminService.getAllElectionsWithVotes(communityId);
  }

  /** Makes an approved member an admin of this community too. */
  @Put('communities/:communityId/members/:membershipId/admin')
  async promoteToAdmin(
    @Param('communityId') communityId: string,
    @Param('membershipId') membershipId: string,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.promoteToAdmin(membershipId, communityId, adminId);
  }

  /** Takes admin rights back from another admin; they stay a member. */
  @Delete('communities/:communityId/members/:membershipId/admin')
  async demoteAdmin(
    @Param('communityId') communityId: string,
    @Param('membershipId') membershipId: string,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.demoteAdmin(membershipId, communityId, adminId);
  }

  @Put('communities/:communityId/status')
  async updateStatus(
    @Param('communityId') communityId: string,
    @Body() updateUserStatus: UpdateUserStatus,
    @CurrentUser('id') adminId: string,
  ) {
    await this.adminService.updateStatus(
      updateUserStatus,
      communityId,
      adminId,
    );
    return { message: 'Status updated successfully' };
  }

  @Get('communities/:communityId/elections/:id/results')
  async getElectionResults(
    @Param('communityId') communityId: string,
    @Param('id') id: string,
  ) {
    const electionResults = await this.adminService.getElectionResults(
      id,
      communityId,
    );
    return { message: 'Election results', electionResults };
  }

  /** A printable record of a closed vote, for the board's files. */
  @Get('communities/:communityId/elections/:id/record')
  async getElectionRecord(
    @Param('communityId') communityId: string,
    @Param('id') id: string,
  ): Promise<Sendable<ElectionRecord>> {
    return this.adminService.getElectionRecord(id, communityId);
  }

  @Put('communities/:communityId/close/election/:electionId')
  async closeElection(
    @Param('communityId') communityId: string,
    @Param('electionId') electionId: string,
    @CurrentUser('id') adminId: string,
  ) {
    await this.adminService.closeElection(electionId, communityId, adminId);
    return { message: 'Election closed successfully' };
  }

  /** Who did what in this community, newest first. */
  @Get('communities/:communityId/audit')
  async auditLog(@Param('communityId') communityId: string) {
    return this.audit.list(communityId);
  }
}
