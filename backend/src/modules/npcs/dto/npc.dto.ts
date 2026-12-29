import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { NpcRole, PreferenceLevel, Season } from '../../../common/enums/wiki.enums';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class NpcScheduleSlotDto {
  @ApiProperty({ example: '09:00 - 17:00' })
  @IsString()
  time: string;

  @ApiProperty({ example: 'จันทร์ - เสาร์ (ยกเว้นวันจันทร์ในฤดูร้อน)' })
  @IsString()
  days: string;

  @ApiPropertyOptional({ example: 'แดดออก' })
  @IsOptional()
  @IsString()
  weather?: string;

  @ApiProperty({ example: 'ห้องสมุด (Library)' })
  @IsString()
  location: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateNpcDto {
  @ApiProperty()
  @IsUUID()
  gameId: string;

  @ApiProperty({ example: 'maria' })
  @IsString()
  @MaxLength(140)
  slug: string;

  @ApiProperty({ example: 'มาเรีย' })
  @IsString()
  @MaxLength(160)
  nameTh: string;

  @ApiProperty({ example: 'Maria' })
  @IsString()
  @MaxLength(160)
  nameEn: string;

  @ApiProperty({ enum: NpcRole })
  @IsEnum(NpcRole)
  role: NpcRole;

  @ApiPropertyOptional({ enum: Season })
  @IsOptional()
  @IsEnum(Season)
  birthdaySeason?: Season;

  @ApiPropertyOptional({ example: 11 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(30)
  birthdayDay?: number;

  @ApiProperty({ example: 'ห้องสมุด / บ้านนายกเทศมนตรี' })
  @IsString()
  @MaxLength(200)
  location: string;

  @ApiPropertyOptional({ example: 'พ่อ: นายกเทศมนตรีโธมัส, แม่: แอนนา' })
  @IsOptional()
  @IsString()
  @MaxLength(220)
  family?: string;

  @ApiPropertyOptional({ example: 'แฮร์ริส (Harris)' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  rivalName?: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  heartEventsSummary?: string;

  @ApiPropertyOptional({ type: [NpcScheduleSlotDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NpcScheduleSlotDto)
  schedule?: NpcScheduleSlotDto[];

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

export class UpdateNpcDto extends PartialType(CreateNpcDto) {}

export class QueryNpcDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: NpcRole })
  @IsOptional()
  @IsEnum(NpcRole)
  role?: NpcRole;

  @ApiPropertyOptional({ enum: Season })
  @IsOptional()
  @IsEnum(Season)
  birthdaySeason?: Season;
}

export class UpsertNpcPreferenceDto {
  @ApiProperty()
  @IsUUID()
  itemId: string;

  @ApiProperty({ enum: PreferenceLevel })
  @IsEnum(PreferenceLevel)
  level: PreferenceLevel;

  @ApiPropertyOptional({ example: 'ให้แล้วได้คะแนนความรักสูงมาก' })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  note?: string;
}
