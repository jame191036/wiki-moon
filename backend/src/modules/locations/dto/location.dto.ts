import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { LocationCategory } from '../../../common/enums/wiki.enums';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class CreateLocationDto {
  @ApiProperty()
  @IsUUID()
  gameId: string;

  @ApiProperty({ example: 'flower-shop' })
  @IsString()
  @MaxLength(140)
  slug: string;

  @ApiProperty({ example: 'ร้านดอกไม้' })
  @IsString()
  @MaxLength(180)
  nameTh: string;

  @ApiProperty({ example: 'Flower Shop' })
  @IsString()
  @MaxLength(180)
  nameEn: string;

  @ApiProperty({ enum: LocationCategory })
  @IsEnum(LocationCategory)
  category: LocationCategory;

  @ApiPropertyOptional({ example: 'ลิลเลีย (Lillia) และโปปุริ (Popuri)' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  ownerName?: string;

  @ApiProperty({ example: '09:00 - 17:00 น.' })
  @IsString()
  @MaxLength(160)
  openHours: string;

  @ApiProperty({ example: 'ปิดวันเสาร์และอาทิตย์' })
  @IsString()
  @MaxLength(160)
  closedDays: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  services?: string[];

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class UpdateLocationDto extends PartialType(CreateLocationDto) {}

export class QueryLocationDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: LocationCategory })
  @IsOptional()
  @IsEnum(LocationCategory)
  category?: LocationCategory;
}
