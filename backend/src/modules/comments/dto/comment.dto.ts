import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CommentTargetType } from '../../../common/enums/wiki.enums';

export class CreateCommentDto {
  @ApiProperty({ description: 'UUID ของเกม' })
  @IsUUID()
  gameId: string;

  @ApiProperty({ enum: CommentTargetType, example: CommentTargetType.GUIDE })
  @IsEnum(CommentTargetType)
  targetType: CommentTargetType;

  @ApiProperty({
    example: 'getting-started',
    description: 'slug หรือ key ของหน้าที่คอมเมนต์อยู่',
  })
  @IsString()
  @MaxLength(160)
  targetKey: string;

  @ApiProperty({ example: 'ชาวไร่ใจดี' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  authorName: string;

  @ApiProperty({ example: 'ขอบคุณสำหรับบทสรุปมากครับ หา Power Berry ครบแล้ว!' })
  @IsString()
  @MinLength(2)
  @MaxLength(2000)
  content: string;

  @ApiPropertyOptional({ description: 'UUID ของคอมเมนต์หลัก (กรณีตอบกลับ)' })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}

export class QueryCommentDto {
  @ApiProperty({ description: 'UUID หรือ slug ของเกม' })
  @IsString()
  game: string;

  @ApiPropertyOptional({ enum: CommentTargetType })
  @IsOptional()
  @IsEnum(CommentTargetType)
  targetType?: CommentTargetType;

  @ApiPropertyOptional({ example: 'getting-started' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  targetKey?: string;
}
