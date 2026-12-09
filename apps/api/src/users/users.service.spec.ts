import { UsersService } from './users.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('UsersService.findAdmins', () => {
  it("lists the community's admins with name and email, oldest first", async () => {
    const findMany = jest.fn().mockResolvedValue([
      {
        id: 'row1',
        memberId: 'u1',
        member: { name: 'Ana', email: 'ana@x.com' },
      },
      { id: 'row2', memberId: 'u2', member: null },
    ]);
    const service = new UsersService({
      communityMembers: { findMany },
    } as never);

    await expect(service.findAdmins('c1')).resolves.toEqual([
      { id: 'row1', memberId: 'u1', name: 'Ana', email: 'ana@x.com' },
      { id: 'row2', memberId: 'u2', name: '', email: '' },
    ]);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { communityId: 'c1', memberRole: 'ADMIN' },
        orderBy: { createdAt: 'asc' },
      }),
    );
  });
});
