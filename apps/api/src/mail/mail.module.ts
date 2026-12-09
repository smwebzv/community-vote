import { Global, Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
import { PrismaModule } from 'src/prisma/prisma.module';

// Same setup as pwa_backend: @nestjs-modules/mailer + MAIL_* env variables,
// port 587 with STARTTLS (secure: false).
@Global()
@Module({
  imports: [
    PrismaModule,
    MailerModule.forRootAsync({
      useFactory: () => ({
        transport: {
          host: process.env.MAIL_HOST ?? 'smtp.gmail.com',
          port: +(process.env.MAIL_PORT ?? 587),
          secure: false,
          auth: {
            user: process.env.MAIL_USER ?? '',
            pass: process.env.MAIL_PASS ?? '',
          },
        },
        defaults: {
          from:
            process.env.MAIL_FROM ||
            `Community Vote <${process.env.MAIL_USER ?? 'no-reply@localhost'}>`,
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
