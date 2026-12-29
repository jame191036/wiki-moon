import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { GuideCategory } from '../../../common/enums/wiki.enums';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class CreateGuideDto {
  @ApiProperty()
  @IsUUID()
  gameId: string;

  @ApiProperty({ example: 'getting-started' })
  @IsString()
  @MaxLength(140)
  slug: string;

  @ApiProperty({ example: 'เริ่มเกมส์' })
  @IsString()
  @MaxLength(220)
  title: string;

  @ApiProperty({ example: 'ปุ่มคำสั่งต่างๆ การตั้งชื่อ เซฟตัวละคร ข้อมูลในบ้าน' })
  @IsString()
  summary: string;

  @ApiProperty({ enum: GuideCategory, example: GuideCategory.GETTING_STARTED })
  @IsEnum(GuideCategory)
  category: GuideCategory;

  @ApiPropertyOptional({ example: 'gamepad-2' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  icon?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiProperty({ description: 'เนื้อหาบทสรุปในรูปแบบ Markdown' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ example: 'items', description: 'ลิงก์ไปหน้าตารางข้อมูลที่เกี่ยวข้อง (ถ้ามี)' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  linkedRoute?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class UpdateGuideDto extends PartialType(CreateGuideDto) {}

export class QueryGuideDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: GuideCategory })
  @IsOptional()
  @IsEnum(GuideCategory)
  category?: GuideCategory;
}
