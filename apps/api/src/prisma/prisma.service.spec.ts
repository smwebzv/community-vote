import { PrismaService } from './prisma.service';

const connect = jest.fn();

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {
    $connect = connect;
  },
}));
jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: class PrismaPg {} }));
jest.mock('pg', () => ({ Pool: class Pool {} }));

describe('PrismaService', () => {
  it('connects to the database when the module starts', async () => {
    const service = new PrismaService();
    await service.onModuleInit();
    expect(connect).toHaveBeenCalledTimes(1);
  });
});
