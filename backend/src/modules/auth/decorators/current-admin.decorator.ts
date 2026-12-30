import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import {
  AdminJwtPayload,
  AuthenticatedRequest,
} from '../guards/jwt-auth.guard';

export const CurrentAdmin = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AdminJwtPayload | undefined => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.user;
  },
);
