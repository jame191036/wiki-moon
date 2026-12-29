import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GuidesService } from './guides.service';
import { CreateGuideDto, QueryGuideDto, UpdateGuideDto } from './dto/guide.dto';

@ApiTags('Guides')
@Controller()
export class GuidesController {
  constructor(private readonly guidesService: GuidesService) {}

  @Get('games/:gameSlug/guides')
  @ApiOperation({ summary: 'ดึงบทสรุปทั้งหมดของเกมตาม slug' })
  findByGame(
    @Param('gameSlug') gameSlug: string,
    @Query() query: QueryGuideDto,
  ) {
    return this.guidesService.findByGameSlug(gameSlug, query);
  }

  @Get('games/:gameSlug/guides/:guideSlug')
  @ApiOperation({ summary: 'อ่านบทสรุปรายหัวข้อพร้อมสารบัญและหน้าก่อน/ถัดไป' })
  findOne(
    @Param('gameSlug') gameSlug: string,
    @Param('guideSlug') guideSlug: string,
  ) {
    return this.guidesService.findOneBySlug(gameSlug, guideSlug);
  }

  @Post('guides')
  @ApiOperation({ summary: 'สร้างบทสรุปใหม่' })
  create(@Body() dto: CreateGuideDto) {
    return this.guidesService.create(dto);
  }

  @Patch('guides/:id')
  @ApiOperation({ summary: 'แก้ไขบทสรุป' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateGuideDto) {
    return this.guidesService.update(id, dto);
  }

  @Delete('guides/:id')
  @ApiOperation({ summary: 'ลบบทสรุป' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.guidesService.remove(id);
  }
}
