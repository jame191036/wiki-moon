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
import { ItemsService } from './items.service';
import { CreateItemDto, QueryItemDto, UpdateItemDto } from './dto/item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Items')
@Controller()
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get('games/:gameSlug/items')
  @ApiOperation({ summary: 'ดึงตารางไอเทมของเกมพร้อมฟิลเตอร์หมวดหมู่ ฤดูกาล และค้นหาไทย/อังกฤษ' })
  findByGame(
    @Param('gameSlug') gameSlug: string,
    @Query() query: QueryItemDto,
  ) {
    return this.itemsService.findByGameSlug(gameSlug, query);
  }

  @Get('games/:gameSlug/items/:itemSlug')
  @ApiOperation({ summary: 'ดูรายละเอียดไอเทมและรายชื่อ NPC ที่ชอบ/ไม่ชอบ' })
  findOne(
    @Param('gameSlug') gameSlug: string,
    @Param('itemSlug') itemSlug: string,
  ) {
    return this.itemsService.findOneBySlug(gameSlug, itemSlug);
  }

  @Post('items')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] เพิ่มไอเทมใหม่' })
  create(@Body() dto: CreateItemDto) {
    return this.itemsService.create(dto);
  }

  @Patch('items/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] แก้ไขข้อมูลไอเทม' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateItemDto) {
    return this.itemsService.update(id, dto);
  }

  @Delete('items/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ลบไอเทม' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.itemsService.remove(id);
  }
}
