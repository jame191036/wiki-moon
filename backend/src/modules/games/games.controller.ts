import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GamesService } from './games.service';
import { CreateGameDto, UpdateGameDto } from './dto/game.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Games')
@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Get()
  @ApiOperation({ summary: 'ดึงรายการเกมทั้งหมดพร้อมจำนวนบทสรุปและข้อมูล' })
  findAll() {
    return this.gamesService.findAll();
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ดึงรายการเกมทั้งหมด (รวมที่ยังไม่เผยแพร่)' })
  findAllForAdmin() {
    return this.gamesService.findAllForAdmin();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'ดึงข้อมูลเกมและสารบัญบทสรุปหลักตาม slug' })
  getOverview(@Param('slug') slug: string) {
    return this.gamesService.getOverviewBySlug(slug);
  }

  @Get(':slug/calendar')
  @ApiOperation({
    summary: 'ดึงข้อมูลปฏิทิน 4 ฤดู (วันเกิด NPC, เทศกาล/อีเวนต์ และวันหยุดร้านค้า)',
  })
  getCalendar(@Param('slug') slug: string) {
    return this.gamesService.getCalendarBySlug(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] เพิ่มเกมใหม่เข้าสู่ระบบ Wiki Moon' })
  create(@Body() dto: CreateGameDto) {
    return this.gamesService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] แก้ไขข้อมูลเกม' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateGameDto) {
    return this.gamesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ลบเกม' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.gamesService.remove(id);
  }
}
