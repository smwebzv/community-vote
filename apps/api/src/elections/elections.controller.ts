import { Controller, Get, Param } from '@nestjs/common';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ElectionsService } from './elections.service';

@Controller('elections')
export class ElectionsController {
  constructor(private readonly electionsService: ElectionsService) {}

  @Get(':communityId')
  async findAll(
    @Param('communityId') communityId: string,
    @CurrentUser('id') userId: string,
  ) {
    const elections = await this.electionsService.findAll(communityId, userId);

    const formattedElections = elections.map((election) => {
      return {
        ...election,
        startDate: election.startDate
          ? election.startDate.toISOString()
          : null,
        endDate: election.endDate
          ? election.endDate.toISOString()
          : null,
      };
    });

    return formattedElections;
  }

  @Get(':communityId/:id')
  async findOne(
    @Param('id') id: string,
    @Param('communityId') communityId: string,
    @CurrentUser('id') userId: string,
  ) {
    const election = await this.electionsService.findOne(id, userId, communityId);
    const formattedElection = {
      ...election,
      startDate: election?.startDate
        ? election.startDate.toISOString()
        : null,
      endDate: election?.endDate
        ? election.endDate.toISOString()
        : null,
    };

    return formattedElection;
  }
}
