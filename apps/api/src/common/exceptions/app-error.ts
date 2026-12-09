import { HttpException } from '@nestjs/common';
import type { AppError } from '@community-vote/shared';

export type { AppError };

export function throwAppException<T extends AppError>(
  ExceptionClass: new (response: AppError) => HttpException,
  error: T,
): never {
  throw new ExceptionClass(error);
}