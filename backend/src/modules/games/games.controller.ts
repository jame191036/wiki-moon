import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GamesService } from './games.service';
import { CreateGameDto, UpdateGameDto } from './dto/game.dto';

@ApiTags('Games')
@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Get()
  @ApiOperation({ summary: 'ดึงรายการเกมทั้งหมดพร้อมจำนวนบทสรุปและข้อมูล' })
  findAll() {
    return this.gamesService.findAll();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'ดึงข้อมูลเกมและสารบัญบทสรุปหลักตาม slug' })
  getOverview(@Param('slug') slug: string) {
    return this.gamesService.getOverviewBySlug(slug);
  }

  @Post()
  @ApiOperation({ summary: 'เพิ่มเกมใหม่เข้าสู่ระบบ Wiki Moon' })
  create(@Body() dto: CreateGameDto) {
    return this.gamesService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'แก้ไขข้อมูลเกม' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateGameDto) {
    return this.gamesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'ลบเกม' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.gamesService.remove(id);
  }
}
