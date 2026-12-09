import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import dns from 'node:dns';
import { Pool } from 'pg';
import { PrismaClient } from '../../generated/prisma/client';

dns.setDefaultResultOrder('ipv4first');

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      keepAlive: true,
      // Default idle timeout is 10s. The status cron runs every minute, so
      // a quiet minute would drop the socket and force a fresh DNS lookup.
      idleTimeoutMillis: 0,
      connectionTimeoutMillis: 15_000,
    });
    super({ adapter: new PrismaPg(pool) });
  }

  async onModuleInit() {
    await this.$connect();
  }
}