import { Module } from '@nestjs/common';
import { AdminModule } from 'src/admin/admin.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { VoteModule } from 'src/vote/vote.module';
import { McpController } from './mcp.controller';
import { OAuthConsentController } from './oauth-consent.controller';

/** The Claude connector: /mcp, its OAuth metadata, and the consent routes. */
@Module({
  imports: [PrismaModule, AdminModule, VoteModule],
  controllers: [McpController, OAuthConsentController],
})
export class McpModule {}
