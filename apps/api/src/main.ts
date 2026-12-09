import 'dotenv/config';
import dns from 'node:dns';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import * as Sentry from '@sentry/node';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { SupabaseAuthGuard } from './common/guards/supabase-auth.guard';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';

dns.setDefaultResultOrder('ipv4first');

// Error reporting is on only when a DSN is configured.
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? 'development',
    // Votes are secret: never attach request bodies or user details.
    sendDefaultPii: false,
  });
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // Paddle webhooks are signed over the exact raw body.
    rawBody: true,
  });
  // Behind Caddy: use the real client IP (needed for rate limiting).
  app.set('trust proxy', 1);
  app.use(helmet());
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  });

  // GLOBALNI GUARD
  app.useGlobalGuards(app.get(SupabaseAuthGuard));

  // API docs at /docs. Off in production so the API is not advertised.
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Community Vote API')
      .setDescription('Bearer token = the Supabase access token from /auth/login.')
      .addBearerAuth()
      .build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));
  }
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();

