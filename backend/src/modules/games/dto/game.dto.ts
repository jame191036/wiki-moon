import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateGameDto {
  @ApiProperty({ example: 'harvest-moon-64' })
  @IsString()
  @MaxLength(120)
  slug: string;

  @ApiProperty({ example: 'Harvest Moon 64' })
  @IsString()
  @MaxLength(180)
  titleEn: string;

  @ApiProperty({ example: 'ฮาร์เวสต์มูน 64' })
  @IsString()
  @MaxLength(180)
  titleTh: string;

  @ApiProperty({ example: 'Nintendo 64' })
  @IsString()
  @MaxLength(100)
  platform: string;

  @ApiPropertyOptional({ example: 1999 })
  @IsOptional()
  @IsInt()
  @Min(1970)
  releaseYear?: number;

  @ApiPropertyOptional({ example: 'Farming Simulation / RPG' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  genre?: string;

  @ApiProperty({ example: 'บทสรุปเกมปลูกผักในตำนานแห่งหมู่บ้านฟลาวเวอร์บัด' })
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  coverImage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bannerImage?: string;

  @ApiPropertyOptional({ example: '#2f855a' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  accentColor?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class UpdateGameDto extends PartialType(CreateGameDto) {}
