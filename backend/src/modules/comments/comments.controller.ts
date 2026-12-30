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
import { Throttle } from '@nestjs/throttler';
import { CommentsService } from './comments.service';
import { CreateCommentDto, QueryCommentDto } from './dto/comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  @ApiOperation({ summary: 'ดึงคอมเมนต์และคำตอบกลับตามเกมและหน้าปลายทาง' })
  findAll(@Query() query: QueryCommentDto) {
    return this.commentsService.findComments(query);
  }

  @Get('admin/recent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ดึงคอมเมนต์ล่าสุดทั้งหมดสำหรับตรวจสอบและจัดการ' })
  findRecentForAdmin(@Query('game') gameSlug?: string) {
    return this.commentsService.findRecentForAdmin(gameSlug);
  }

  @Post()
  @Throttle({ default: { ttl: 60000, limit: 6 } })
  @ApiOperation({ summary: 'โพสต์คอมเมนต์หรือตอบกลับคอมเมนต์' })
  create(@Body() dto: CreateCommentDto) {
    return this.commentsService.create(dto);
  }

  @Post(':id/like')
  @ApiOperation({ summary: 'กดถูกใจคอมเมนต์' })
  like(@Param('id', ParseUUIDPipe) id: string) {
    return this.commentsService.like(id);
  }

  @Patch(':id/pin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ปักหมุดหรือยกเลิกการปักหมุดคอมเมนต์' })
  togglePin(@Param('id', ParseUUIDPipe) id: string) {
    return this.commentsService.togglePin(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ลบคอมเมนต์' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.commentsService.remove(id);
  }
}
