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
import { QuestsService } from './quests.service';
import {
  CreateQuestDto,
  QueryQuestDto,
  UpdateQuestDto,
} from './dto/quest.dto';

@ApiTags('Quests & Events')
@Controller()
export class QuestsController {
  constructor(private readonly questsService: QuestsService) {}

  @Get('games/:gameSlug/quests')
  @ApiOperation({
    summary: 'ดึงตารางเควสต์ อีเวนต์ เทศกาล อัลบั้มรูป และ Power Berry ของเกม',
  })
  findByGame(
    @Param('gameSlug') gameSlug: string,
    @Query() query: QueryQuestDto,
  ) {
    return this.questsService.findByGameSlug(gameSlug, query);
  }

  @Post('quests')
  @ApiOperation({ summary: 'เพิ่มเควสต์หรืออีเวนต์ใหม่' })
  create(@Body() dto: CreateQuestDto) {
    return this.questsService.create(dto);
  }

  @Patch('quests/:id')
  @ApiOperation({ summary: 'แก้ไขเควสต์หรืออีเวนต์' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateQuestDto) {
    return this.questsService.update(id, dto);
  }

  @Delete('quests/:id')
  @ApiOperation({ summary: 'ลบเควสต์หรืออีเวนต์' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.questsService.remove(id);
  }
}
