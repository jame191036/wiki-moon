import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminRole } from '../entities/admin-user.entity';

export interface AdminJwtPayload {
  sub: string;
  username: string;
  displayName: string;
  role: AdminRole;
}

export interface AuthenticatedRequest {
  headers: {
    authorization?: string;
  };
  user?: AdminJwtPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers?.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'กรุณาเข้าสู่ระบบแอดมินก่อนดำเนินการ (Missing Bearer Token)',
      );
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('ไม่พบโทเค็นยืนยันตัวตน');
    }

    try {
      const payload = await this.jwtService.verifyAsync<AdminJwtPayload>(token);
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException(
        'เซสชันแอดมินหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่',
      );
    }
  }
}
