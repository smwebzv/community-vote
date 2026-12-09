import { Test, TestingModule } from '@nestjs/testing';
import { CommunityController } from './community.controller';
import { CommunityService } from './community.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('CommunityController', () => {
  let controller: CommunityController;
  const service = {
    searchCommunities: jest.fn(),
    getPublicCommunity: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommunityController],
      providers: [{ provide: CommunityService, useValue: service }],
    }).compile();

    controller = module.get<CommunityController>(CommunityController);
  });

  it('searches by name', async () => {
    service.searchCommunities.mockResolvedValue([{ id: 'c1', title: 'Home' }]);
    await expect(controller.findPublic('hom')).resolves.toEqual([
      { id: 'c1', title: 'Home' },
    ]);
    expect(service.searchCommunities).toHaveBeenCalledWith('hom');
  });

  it('searches nothing when no search is given', async () => {
    service.searchCommunities.mockResolvedValue([]);
    await expect(controller.findPublic()).resolves.toEqual([]);
    expect(service.searchCommunities).toHaveBeenCalledWith('');
  });

  it('looks up the community of an invite link by id', async () => {
    service.getPublicCommunity.mockResolvedValue([{ id: 'c1', title: 'Home' }]);
    await expect(controller.findPublic(undefined, 'c1')).resolves.toEqual([
      { id: 'c1', title: 'Home' },
    ]);
    expect(service.getPublicCommunity).toHaveBeenCalledWith('c1');
  });
});
