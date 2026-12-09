import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/** The Supabase user the global auth guard attached to the request. */
export type AuthUser = { id: string; email?: string };

type AuthenticatedRequest = Request & { user: AuthUser };

/** `@CurrentUser()` gives the whole user, `@CurrentUser('id')` just the id. */
export const CurrentUser = createParamDecorator(
  (field: keyof AuthUser | undefined, context: ExecutionContext) => {
    const user = context.switchToHttp().getRequest<AuthenticatedRequest>().user;
    return field ? user?.[field] : user;
  },
);
