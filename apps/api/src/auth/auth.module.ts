import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { GoogleAuthService } from './google-auth.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { SupabaseModule } from 'src/supabase/supabase.module';
import { ConfirmReminderService } from './confirm-reminder.service';
import { ConfirmReminderScheduler } from './confirm-reminder.scheduler';

@Module({
  imports: [PrismaModule, SupabaseModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    GoogleAuthService,
    ConfirmReminderService,
    ConfirmReminderScheduler,
  ],
})
export class AuthModule {}
