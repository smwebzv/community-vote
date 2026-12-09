import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CommunityService } from './community.service';
import { Public } from 'src/common/decorators/public.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateCommunityDto } from './dto/community.create';

@Controller('community')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  /**
   * Public, for sign-up and invite links, and never the whole list: a name
   * search of at least 3 characters (a few matches), or the one community an
   * invite link names by id. Throttled, so names can't be harvested by
   * trying every three letters.
   */
  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Get()
  async findPublic(@Query('search') search?: string, @Query('id') id?: string) {
    if (id) return this.communityService.getPublicCommunity(id);
    return this.communityService.searchCommunities(search ?? '');
  }

  @Get('me/pending')
  async getPendingCommunities(@CurrentUser('id') userId: string) {
    return this.communityService.getPendingCommunitiesByUserId(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.communityService.getCommunityById(id);
  }

  @Get(':communityId/:id')
  isAdmin(@Param('communityId') communityId: string, @Param('id') id: string) {
    return this.communityService.isUserAdmin(communityId, id);
  }

  @Post()
  async createCommunity(
    @Body() createCommunityDto: CreateCommunityDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.communityService.createCommunity(createCommunityDto, userId);
  }

  @Post(':communityId/join')
  async joinCommunity(
    @Param('communityId') communityId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.communityService.joinCommunity(communityId, userId);
  }
}
