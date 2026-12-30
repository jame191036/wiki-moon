import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { timingSafeEqual } from 'crypto';
import { ApiKeysService } from '../api-keys.service';
import { SKIP_API_KEY_METADATA } from '../decorators/public-api.decorator';

interface ApiKeyRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  apiKeyOwner?: {
    id: string;
    name: string;
    keyPrefix: string | null;
  };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly requireApiKey: boolean;
  private readonly internalApiKey: string;

  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
    private readonly apiKeysService: ApiKeysService,
    private readonly jwtService: JwtService,
  ) {
    this.requireApiKey =
      this.configService.get<string>('API_KEY_REQUIRED', 'true') !== 'false';
    this.internalApiKey =
      this.configService.get<string>('INTERNAL_API_KEY') ||
      'wm-internal-dev-key-change-me';
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.requireApiKey) return true;

    const skip = this.reflector.getAllAndOverride<boolean>(
      SKIP_API_KEY_METADATA,
      [context.getHandler(), context.getClass()],
    );
    if (skip) return true;

    const request = context.switchToHttp().getRequest<ApiKeyRequest>();
    if (request.method === 'OPTIONS') return true;

    // 1. Check X-API-Key header
    const rawHeader = request.headers['x-api-key'];
    const providedKey = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    if (providedKey) {
      // 1a. Internal Next.js server-to-server key
      if (safeCompareStrings(providedKey.trim(), this.internalApiKey)) {
        return true;
      }

      // 1b. Approved developer API key stored as SHA-256 hash in DB
      const keyRecord = await this.apiKeysService.validateRawKey(providedKey);
      if (keyRecord) {
        request.apiKeyOwner = {
          id: keyRecord.id,
          name: keyRecord.name,
          keyPrefix: keyRecord.keyPrefix,
        };
        return true;
      }

      throw new UnauthorizedException(
        'API Key ไม่ถูกต้องหรือถูกเพิกถอนแล้ว (Invalid or Revoked X-API-Key)',
      );
    }

    // 2. Allow authenticated Admin JWT Bearer token without requiring extra API key
    const authHeader = request.headers.authorization;
    const bearer = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    if (bearer && bearer.startsWith('Bearer ')) {
      try {
        await this.jwtService.verifyAsync(bearer.slice(7).trim());
        return true;
      } catch {
        // fall through to standard 401 message
      }
    }

    throw new UnauthorizedException(
      'กรุณาแนบ Header X-API-Key เพื่อเข้าถึง Wiki Moon API (สามารถส่งคำขอ API Key ได้ที่หน้า /api-keys)',
    );
  }
}
