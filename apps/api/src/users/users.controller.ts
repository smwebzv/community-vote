import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { VoterRole } from 'generated/prisma/enums';
import { UsersService } from './users.service';
import { UpdateLocaleDto } from './dto/update-locale';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me/locale')
  updateLocale(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateLocaleDto,
  ) {
    return this.usersService.updateLocale(userId, dto.locale);
  }

  // Names and e-mails of every member: only for an admin of THIS community.
  // RolesGuard reads the community from the :communityId route param.
  @Get('voters/:communityId')
  @UseGuards(RolesGuard)
  @Roles(VoterRole.ADMIN)
  async findAll(@Param('communityId') communityId: string) {
    const [voters, admins] = await Promise.all([
      this.usersService.findAllVoters(communityId),
      this.usersService.findAdmins(communityId),
    ]);
    const pendingVoters = voters.filter(
      (voter) => voter.memberStatus === 'PENDING',
    );
    const rejectedVoters = voters.filter(
      (voter) => voter.memberStatus === 'REJECTED',
    ).length;
    const pendingVotersCount = pendingVoters.length;
    const votersCount = voters.length - pendingVotersCount;
    return {
      voters,
      admins,
      votersCount,
      pendingVoters,
      pendingVotersCount,
      rejectedVoters,
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
}
