import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { ApiKey, ApiKeyStatus } from './entities/api-key.entity';
import {
  ApproveApiKeyDto,
  CreateAdminApiKeyDto,
  RequestApiKeyDto,
} from './dto/api-key.dto';

export function hashApiKey(rawKey: string): string {
  return createHash('sha256').update(rawKey).digest('hex');
}

function generateRawApiKey(): { rawKey: string; prefix: string; hash: string } {
  const randomPart = randomBytes(20).toString('hex');
  const rawKey = `wm_live_${randomPart}`;
  const prefix = `${rawKey.slice(0, 14)}...`;
  const hash = hashApiKey(rawKey);
  return { rawKey, prefix, hash };
}

@Injectable()
export class ApiKeysService {
  constructor(
    @InjectRepository(ApiKey)
    private readonly apiKeyRepo: Repository<ApiKey>,
  ) {}

  async submitRequest(dto: RequestApiKeyDto) {
    const email = dto.ownerEmail.trim().toLowerCase();

    const pendingCount = await this.apiKeyRepo.count({
      where: { ownerEmail: email, status: ApiKeyStatus.PENDING },
    });
    if (pendingCount >= 3) {
      throw new BadRequestException(
        'อีเมลนี้มีคำขอที่รออนุมัติอยู่แล้ว กรุณารอแอดมินตรวจสอบก่อนส่งคำขอเพิ่ม',
      );
    }

    const record = await this.apiKeyRepo.save(
      this.apiKeyRepo.create({
        name: dto.name.trim(),
        ownerEmail: email,
        purpose: dto.purpose.trim(),
        status: ApiKeyStatus.PENDING,
        rateLimitPerMin: 60,
      }),
    );

    return {
      id: record.id,
      name: record.name,
      ownerEmail: record.ownerEmail,
      status: record.status,
      createdAt: record.createdAt,
      message:
        'ส่งคำขอ API Key เรียบร้อยแล้ว แอดมินจะตรวจสอบและอนุมัติคีย์ให้เร็วที่สุด',
    };
  }

  async checkStatusByEmail(email: string) {
    const normalized = email.trim().toLowerCase();
    const rows = await this.apiKeyRepo.find({
      where: { ownerEmail: normalized },
      order: { createdAt: 'DESC' },
      take: 20,
    });

    return {
      email: normalized,
      total: rows.length,
      data: rows.map((r) => ({
        id: r.id,
        name: r.name,
        status: r.status,
        keyPrefix: r.keyPrefix,
        rateLimitPerMin: r.rateLimitPerMin,
        requestsCount: r.requestsCount,
        lastUsedAt: r.lastUsedAt,
        approvedAt: r.approvedAt,
        note: r.note,
        createdAt: r.createdAt,
      })),
    };
  }

  async findAllForAdmin() {
    const data = await this.apiKeyRepo.find({
      order: { createdAt: 'DESC' },
    });
    return { total: data.length, data };
  }

  async createDirectlyByAdmin(dto: CreateAdminApiKeyDto, adminUsername: string) {
    const { rawKey, prefix, hash } = generateRawApiKey();

    const saved = await this.apiKeyRepo.save(
      this.apiKeyRepo.create({
        name: dto.name.trim(),
        ownerEmail: dto.ownerEmail.trim().toLowerCase(),
        purpose: dto.purpose.trim(),
        keyPrefix: prefix,
        keyHash: hash,
        status: ApiKeyStatus.ACTIVE,
        rateLimitPerMin: dto.rateLimitPerMin ?? 60,
        approvedBy: adminUsername,
        approvedAt: new Date(),
        note: dto.note?.trim() || null,
      }),
    );

    const sanitized = await this.apiKeyRepo.findOne({ where: { id: saved.id } });
    return {
      apiKey: sanitized,
      plainTextKey: rawKey,
      warning: 'กรุณาคัดลอก API Key นี้เก็บไว้ทันที ระบบจะแสดงคีย์เต็มเพียงครั้งเดียวเท่านั้น',
    };
  }

  async approveRequest(
    id: string,
    dto: ApproveApiKeyDto,
    adminUsername: string,
  ) {
    const record = await this.apiKeyRepo.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException(`ไม่พบคำขอ API Key ID '${id}'`);
    }

    const { rawKey, prefix, hash } = generateRawApiKey();
    record.keyPrefix = prefix;
    record.keyHash = hash;
    record.status = ApiKeyStatus.ACTIVE;
    record.approvedBy = adminUsername;
    record.approvedAt = new Date();
    if (dto.rateLimitPerMin !== undefined) {
      record.rateLimitPerMin = dto.rateLimitPerMin;
    }
    if (dto.note !== undefined) {
      record.note = dto.note.trim() || null;
    }

    await this.apiKeyRepo.save(record);
    const sanitized = await this.apiKeyRepo.findOne({ where: { id: record.id } });

    return {
      apiKey: sanitized,
      plainTextKey: rawKey,
      warning: 'กรุณาคัดลอก API Key นี้เก็บไว้ทันที ระบบจะแสดงคีย์เต็มเพียงครั้งเดียวเท่านั้น',
    };
  }

  async revokeKey(id: string) {
    const record = await this.apiKeyRepo.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException(`ไม่พบ API Key ID '${id}'`);
    }
    record.status = ApiKeyStatus.REVOKED;
    return this.apiKeyRepo.save(record);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.apiKeyRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบ API Key ID '${id}'`);
    }
    return { deleted: true };
  }

  async validateRawKey(rawKey: string): Promise<ApiKey | null> {
    const trimmed = rawKey.trim();
    if (!trimmed) return null;

    const hash = hashApiKey(trimmed);
    const found = await this.apiKeyRepo.findOne({
      where: { keyHash: hash, status: ApiKeyStatus.ACTIVE },
    });
    if (!found) return null;

    // Non-blocking usage tracking
    void this.apiKeyRepo
      .createQueryBuilder()
      .update(ApiKey)
      .set({
        requestsCount: () => '"requests_count" + 1',
        lastUsedAt: new Date(),
      })
      .where('id = :id', { id: found.id })
      .execute()
      .catch(() => undefined);

    return found;
  }
}
