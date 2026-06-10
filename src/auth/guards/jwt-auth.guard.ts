import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class TempJwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err, user) {
    if (err || !user || !user.isTemp) {
      throw (
        err ||
        new UnauthorizedException({
          code: 'AUTH_ERR_UNAUTHORIZED',
          message: 'Valid temporary token required',
        })
      );
    }
    return user;
  }
}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err, user) {
    if (err || !user || user.isTemp) {
      throw (
        err ||
        new UnauthorizedException({
          code: 'AUTH_ERR_UNAUTHORIZED',
          message: 'Valid access token required',
        })
      );
    }
    return user;
  }
}
