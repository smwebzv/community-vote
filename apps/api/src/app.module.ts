import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { validateEnv } from './config/env';
import { HealthController } from './health/health.controller';
import { AuditModule } from './audit/audit.module';
import { PrivacyModule } from './privacy/privacy.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { SupabaseModule } from './supabase/supabase.module';
import { AdminModule } from './admin/admin.module';
import { ElectionsModule } from './elections/elections.module';
import { SupabaseAuthGuard } from './common/guards/supabase-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { VoteModule } from './vote/vote.module';
import { ScheduleModule } from '@nestjs/schedule';
import { CommunityModule } from './community/community.module';
import { MailModule } from './mail/mail.module';
import { VoteInvitesModule } from './vote-invites/vote-invites.module';
import { BillingModule } from './billing/billing.module';
import { McpModule } from './mcp/mcp.module';
import { SupportController } from './support/support.controller';

@Module({
  imports: [
    // Fails the start-up with one readable error when the environment is wrong.
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Global rate limit per IP: 120 requests / minute. Auth and voting routes
    // tighten it with @Throttle(); the Paddle webhook opts out with @SkipThrottle().
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    AuditModule,
    PrivacyModule,
    SupabaseModule,
    UsersModule,
    AuthModule,
    AdminModule,
    ElectionsModule,
    VoteModule,
    ScheduleModule.forRoot(),
    CommunityModule,
    MailModule,
    VoteInvitesModule,
    BillingModule,
    McpModule,
  ],
  controllers: [HealthController, SupportController],
  providers: [
    SupabaseAuthGuard,
    RolesGuard,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
