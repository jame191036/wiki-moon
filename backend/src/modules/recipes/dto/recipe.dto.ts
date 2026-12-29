import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class CreateRecipeDto {
  @ApiProperty()
  @IsUUID()
  gameId: string;

  @ApiProperty({ example: 'cream-of-turnip-stew' })
  @IsString()
  @MaxLength(140)
  slug: string;

  @ApiProperty({ example: 'สตูว์ครีมหัวไชเท้า' })
  @IsString()
  @MaxLength(180)
  nameTh: string;

  @ApiProperty({ example: 'Cream of Turnip Stew' })
  @IsString()
  @MaxLength(180)
  nameEn: string;

  @ApiProperty({ type: [String], example: ['หัวไชเท้า (Turnip)', 'นมวัว (Milk)'] })
  @IsArray()
  @IsString({ each: true })
  ingredients: string[];

  @ApiPropertyOptional({ type: [String], example: ['ห้องครัว (Kitchen)'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  utensils?: string[];

  @ApiProperty({ example: 'มอบหัวไชเท้าให้ป้าแอนนา (Anna) หรือชาวเมืองเพื่อรับสูตรอาหาร' })
  @IsString()
  howToUnlock: string;

  @ApiProperty({ example: 'บันทึกในสมุดสูตรอาหาร (Recipe Book) ในห้องครัว' })
  @IsString()
  effect: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class UpdateRecipeDto extends PartialType(CreateRecipeDto) {}

export class QueryRecipeDto extends PaginationQueryDto {}
