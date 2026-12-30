import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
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
import { QuestType, Season } from '../../../common/enums/wiki.enums';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class CreateQuestDto {
  @ApiProperty()
  @IsUUID()
  gameId: string;

  @ApiProperty({ example: 'firefly-photo-maria' })
  @IsString()
  @MaxLength(140)
  slug: string;

  @ApiProperty({ example: 'อัลบั้มรูป: ดูหิ่งห้อยกับมาเรีย' })
  @IsString()
  @MaxLength(220)
  titleTh: string;

  @ApiProperty({ example: 'Maria Firefly Photo Event' })
  @IsString()
  @MaxLength(220)
  titleEn: string;

  @ApiProperty({ enum: QuestType })
  @IsEnum(QuestType)
  type: QuestType;

  @ApiPropertyOptional({ enum: Season, default: Season.ALL })
  @IsOptional()
  @IsEnum(Season)
  season?: Season;

  @ApiPropertyOptional({ example: 'วันที่ 1 - 10 ฤดูร้อน' })
  @IsOptional()
  @IsString()
  @MaxLength(220)
  day?: string;

  @ApiPropertyOptional({ example: 'ภูเขา (Mountain)' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @ApiProperty({ example: 'มาเรียมีหัวใจสีชมพู (Pink Heart) ในฤดูร้อน' })
  @IsString()
  conditions: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  steps?: string[];

  @ApiProperty({ example: 'รูปถ่ายหิ่งห้อยกับมาเรียในอัลบั้ม (Photo Album)' })
  @IsString()
  reward: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  missable?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  relatedNpcId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  relatedItemId?: string;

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

export class UpdateQuestDto extends PartialType(CreateQuestDto) {}

export class QueryQuestDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: QuestType })
  @IsOptional()
  @IsEnum(QuestType)
  type?: QuestType;

  @ApiPropertyOptional({ enum: Season })
  @IsOptional()
  @IsEnum(Season)
  season?: Season;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : undefined,
  )
  @IsBoolean()
  missable?: boolean;
}
