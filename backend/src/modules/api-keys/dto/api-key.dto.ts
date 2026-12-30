import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class RequestApiKeyDto {
  @ApiProperty({
    example: 'My Harvest Moon Companion App',
    description: 'ชื่อแอป โปรเจกต์ หรือชื่อผู้ขอใช้งาน',
  })
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อโปรเจกต์หรือชื่อผู้ขอ' })
  @MaxLength(120)
  name: string;

  @ApiProperty({
    example: 'developer@example.com',
    description: 'อีเมลสำหรับติดต่อและตรวจสอบสถานะคำขอ',
  })
  @IsEmail({}, { message: 'กรุณากรอกอีเมลให้ถูกต้อง' })
  @MaxLength(180)
  ownerEmail: string;

  @ApiProperty({
    example: 'ใช้ดึงข้อมูลไอเทมและปฏิทินไปทำ Discord Bot สำหรับเพื่อนในกลุ่ม',
    description: 'วัตถุประสงค์การใช้งาน API',
  })
  @IsString()
  @MinLength(8, { message: 'กรุณาระบุวัตถุประสงค์อย่างน้อย 8 ตัวอักษร' })
  @MaxLength(1000)
  purpose: string;
}

export class CreateAdminApiKeyDto extends RequestApiKeyDto {
  @ApiPropertyOptional({ default: 60, description: 'โควตาคำขอต่อนาที (อ้างอิง)' })
  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(1000)
  rateLimitPerMin?: number;

  @ApiPropertyOptional({ description: 'หมายเหตุจากแอดมิน' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class ApproveApiKeyDto {
  @ApiPropertyOptional({ default: 60 })
  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(1000)
  rateLimitPerMin?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class QueryApiKeyStatusDto {
  @ApiProperty({ description: 'อีเมลที่ใช้ส่งคำขอ API Key' })
  @IsEmail({}, { message: 'กรุณากรอกอีเมลให้ถูกต้อง' })
  email: string;
}
