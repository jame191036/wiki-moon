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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { QuestsService } from './quests.service';
import {
  CreateQuestDto,
  QueryQuestDto,
  UpdateQuestDto,
} from './dto/quest.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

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
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] เพิ่มเควสต์หรืออีเวนต์ใหม่' })
  create(@Body() dto: CreateQuestDto) {
    return this.questsService.create(dto);
  }

  @Patch('quests/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] แก้ไขเควสต์หรืออีเวนต์' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateQuestDto) {
    return this.questsService.update(id, dto);
  }

  @Delete('quests/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ลบเควสต์หรืออีเวนต์' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.questsService.remove(id);
  }
}
