import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { SupabaseService } from '../../supabase/supabase.service';
import { isTransientAuthError } from '../../supabase/auth-errors';
import { jwtClaims } from '../../supabase/jwt-claims';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly supabase: SupabaseService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const req = context.switchToHttp().getRequest();

    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException();
    }

    const [scheme, token] = String(authHeader).split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException();
    }

    const { data, error } = await this.supabase
      .getAdminClient()
      .auth.getUser(token);

    // Supabase down is not "bad token": a 401 here makes the frontend try a
    // refresh and, failing that, log the user out.
    if (isTransientAuthError(error)) {
      throw new ServiceUnavailableException('Auth service unavailable');
    }
    if (error || !data.user) {
      throw new UnauthorizedException();
    }

    // A token issued to an app through Supabase's OAuth server (Claude) is
    // for /mcp only, which checks it itself: it must not cast votes or
    // delete the account through the rest of the API.
    if (jwtClaims(token).client_id) {
      throw new UnauthorizedException();
    }

    req.user = data.user;

    return true;
  }
}
