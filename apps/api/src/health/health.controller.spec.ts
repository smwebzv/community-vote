import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('HealthController', () => {
  it('is ok while the database answers', async () => {
    const prisma = { $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]) };
    const controller = new HealthController(prisma as never);
    await expect(controller.check()).resolves.toMatchObject({ status: 'ok' });
  });

  it('is 503 when the database is down', async () => {
    const prisma = { $queryRaw: jest.fn().mockRejectedValue(new Error('down')) };
    const controller = new HealthController(prisma as never);
    await expect(controller.check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
