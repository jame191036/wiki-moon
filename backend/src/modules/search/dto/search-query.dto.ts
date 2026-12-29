import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class GlobalSearchQueryDto {
  @ApiProperty({
    example: 'มาเรีย',
    description: 'คำค้นหา รองรับทั้งภาษาไทยและภาษาอังกฤษ',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  q: string;

  @ApiPropertyOptional({
    example: 'harvest-moon-64',
    description: 'ระบุ slug ของเกมหากต้องการจำกัดการค้นหาเฉพาะเกมเดียว',
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  game?: string;

  @ApiPropertyOptional({ default: 6, minimum: 1, maximum: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  limit?: number = 6;
}
