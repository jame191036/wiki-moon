import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { ItemCategory, Season } from '../../../common/enums/wiki.enums';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class CreateItemDto {
  @ApiProperty()
  @IsUUID()
  gameId: string;

  @ApiProperty({ example: 'turnip' })
  @IsString()
  @MaxLength(140)
  slug: string;

  @ApiProperty({ example: 'หัวไชเท้า' })
  @IsString()
  @MaxLength(180)
  nameTh: string;

  @ApiProperty({ example: 'Turnip' })
  @IsString()
  @MaxLength(180)
  nameEn: string;

  @ApiProperty({ enum: ItemCategory })
  @IsEnum(ItemCategory)
  category: ItemCategory;

  @ApiPropertyOptional({ enum: Season, default: Season.ALL })
  @IsOptional()
  @IsEnum(Season)
  season?: Season;

  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  @IsInt()
  @Min(0)
  buyPrice?: number;

  @ApiPropertyOptional({ example: 60 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sellPrice?: number;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  @Min(0)
  growthDays?: number;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsInt()
  @Min(0)
  regrowDays?: number;

  @ApiProperty({ example: 'ซื้อเมล็ดที่ร้านดอกไม้ (Flower Shop) ในฤดูใบไม้ผลิ' })
  @IsString()
  obtainMethod: string;

  @ApiProperty({ example: 'พืชเริ่มต้นที่โตเร็วที่สุด คุ้มค่าในต้นฤดูใบไม้ผลิ' })
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class UpdateItemDto extends PartialType(CreateItemDto) {}

export class QueryItemDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ItemCategory })
  @IsOptional()
  @IsEnum(ItemCategory)
  category?: ItemCategory;

  @ApiPropertyOptional({ enum: Season })
  @IsOptional()
  @IsEnum(Season)
  season?: Season;
}
