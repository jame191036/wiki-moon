import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface UploadedImageFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const ALLOWED_FOLDERS = new Set([
  'games',
  'npcs',
  'items',
  'quests',
  'general',
]);

@Injectable()
export class MediaService {
  private readonly supabaseUrl: string;
  private readonly supabaseServiceRoleKey: string;
  private readonly bucket: string;
  private readonly publicBackendUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.supabaseUrl = (
      this.configService.get<string>('SUPABASE_URL') || ''
    )
      .trim()
      .replace(/\/$/, '');
    this.supabaseServiceRoleKey = (
      this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY') || ''
    ).trim();
    this.bucket = (
      this.configService.get<string>('SUPABASE_STORAGE_BUCKET') ||
      'wiki-moon-media'
    ).trim();
    const port = this.configService.get<number>('PORT', 4000);
    this.publicBackendUrl = (
      this.configService.get<string>('PUBLIC_BACKEND_URL') ||
      `http://localhost:${port}`
    )
      .trim()
      .replace(/\/$/, '');
  }

  getStatus() {
    const usesSupabase = Boolean(
      this.supabaseUrl && this.supabaseServiceRoleKey,
    );
    return {
      provider: usesSupabase ? ('supabase' as const) : ('local' as const),
      bucket: usesSupabase ? this.bucket : 'local:/uploads',
      maxSizeMb: 5,
      allowedTypes: Object.keys(ALLOWED_MIME_EXT),
    };
  }

  async uploadImage(file: UploadedImageFile, rawFolder?: string) {
    if (!file || !file.buffer || file.size === 0) {
      throw new BadRequestException('กรุณาเลือกไฟล์รูปภาพที่ต้องการอัปโหลด');
    }

    const ext = ALLOWED_MIME_EXT[file.mimetype];
    if (!ext) {
      throw new BadRequestException(
        'รองรับเฉพาะไฟล์รูปภาพ PNG, JPG, WEBP หรือ GIF เท่านั้น',
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException('ขนาดไฟล์รูปภาพต้องไม่เกิน 5 MB');
    }

    const folder =
      rawFolder && ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'general';
    const fileName = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
    const objectPath = `${folder}/${fileName}`;

    // 1. Supabase Storage (when SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are configured)
    if (this.supabaseUrl && this.supabaseServiceRoleKey) {
      const uploadUrl = `${this.supabaseUrl}/storage/v1/object/${encodeURIComponent(this.bucket)}/${objectPath}`;
      const res = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.supabaseServiceRoleKey}`,
          apikey: this.supabaseServiceRoleKey,
          'Content-Type': file.mimetype,
          'x-upsert': 'true',
        },
        body: new Uint8Array(file.buffer),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        throw new InternalServerErrorException(
          `อัปโหลดไปยัง Supabase Storage ไม่สำเร็จ (ตรวจว่าสร้าง Public Bucket ชื่อ '${this.bucket}' แล้ว): ${errText}`,
        );
      }

      const publicUrl = `${this.supabaseUrl}/storage/v1/object/public/${encodeURIComponent(this.bucket)}/${objectPath}`;
      return {
        url: publicUrl,
        path: objectPath,
        provider: 'supabase' as const,
        size: file.size,
        mimeType: file.mimetype,
      };
    }

    // 2. Local Disk Fallback (works immediately in local dev without extra keys)
    const uploadsRoot = path.resolve(process.cwd(), 'uploads');
    const targetDir = path.join(uploadsRoot, folder);
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, fileName), file.buffer);

    return {
      url: `${this.publicBackendUrl}/uploads/${objectPath}`,
      path: objectPath,
      provider: 'local' as const,
      size: file.size,
      mimeType: file.mimetype,
    };
  }
}
