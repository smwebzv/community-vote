import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import * as Sentry from '@sentry/node';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { statusCode, message, code, errors, plan, activeElections } =
      this.normalizeException(exception);

    // Only real server faults are reported. 4xx (bad input, auth) is routine.
    if (statusCode >= 500) {
      this.logger.error(
        `${request.method} ${request.path} -> ${statusCode}: ${
          exception instanceof Error ? exception.message : String(exception)
        }`,
        exception instanceof Error ? exception.stack : undefined,
      );
      Sentry.captureException(exception);
    }

    response.status(statusCode).json({
      statusCode,
      ...(code ? { code } : {}),
      message,
      ...(plan ? { plan } : {}),
      ...(typeof activeElections === 'number' ? { activeElections } : {}),
      ...(errors ? { errors } : {}),
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private normalizeException(exception: unknown): {
    statusCode: number;
    message: string;
    code?: string;
    errors?: string[];
    plan?: string;
    activeElections?: number;
  } {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        return { statusCode, message: exceptionResponse };
      }

      const body = exceptionResponse as Record<string, unknown>;

      if (Array.isArray(body.message)) {
        return {
          statusCode,
          message: 'Validation failed',
          errors: body.message as string[],
        };
      }

      const nested =
        body.message && typeof body.message === 'object'
          ? (body.message as Record<string, unknown>)
          : body;
      const message =
        typeof nested.message === 'string'
          ? nested.message
          : typeof body.message === 'string'
            ? body.message
            : String(body.error ?? exception.message);

      return {
        statusCode,
        code:
          typeof nested.code === 'string'
            ? nested.code
            : typeof body.code === 'string'
              ? body.code
              : undefined,
        message,
        plan:
          typeof nested.plan === 'string'
            ? nested.plan
            : typeof body.plan === 'string'
              ? body.plan
              : undefined,
        activeElections:
          typeof nested.activeElections === 'number'
            ? nested.activeElections
            : typeof body.activeElections === 'number'
              ? body.activeElections
              : undefined,
      };
    }

    if (exception instanceof Error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message:
          process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : exception.message,
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    };
  }
}
