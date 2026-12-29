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
import { NpcsService } from './npcs.service';
import {
  CreateNpcDto,
  QueryNpcDto,
  UpdateNpcDto,
  UpsertNpcPreferenceDto,
} from './dto/npc.dto';

@ApiTags('NPCs')
@Controller()
export class NpcsController {
  constructor(private readonly npcsService: NpcsService) {}

  @Get('games/:gameSlug/npcs')
  @ApiOperation({ summary: 'ดึงรายชื่อ NPC / สาวๆ ที่จีบได้ พร้อมของที่ชอบและตารางเวลา' })
  findByGame(
    @Param('gameSlug') gameSlug: string,
    @Query() query: QueryNpcDto,
  ) {
    return this.npcsService.findByGameSlug(gameSlug, query);
  }

  @Get('games/:gameSlug/npcs/:npcSlug')
  @ApiOperation({ summary: 'ดูรายละเอียด NPC รายบุคคล ตารางเวลา และของที่ชอบ/ไม่ชอบทั้งหมด' })
  findOne(
    @Param('gameSlug') gameSlug: string,
    @Param('npcSlug') npcSlug: string,
  ) {
    return this.npcsService.findOneBySlug(gameSlug, npcSlug);
  }

  @Post('npcs')
  @ApiOperation({ summary: 'เพิ่ม NPC ใหม่' })
  create(@Body() dto: CreateNpcDto) {
    return this.npcsService.create(dto);
  }

  @Patch('npcs/:id')
  @ApiOperation({ summary: 'แก้ไขข้อมูล NPC' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateNpcDto) {
    return this.npcsService.update(id, dto);
  }

  @Post('npcs/:id/preferences')
  @ApiOperation({ summary: 'กำหนดหรืออัปเดตระดับความชอบของขวัญระหว่าง NPC กับ Item' })
  upsertPreference(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpsertNpcPreferenceDto,
  ) {
    return this.npcsService.upsertPreference(id, dto);
  }

  @Delete('npcs/:id')
  @ApiOperation({ summary: 'ลบ NPC' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.npcsService.remove(id);
  }
}
