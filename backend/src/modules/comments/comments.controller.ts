import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto, QueryCommentDto } from './dto/comment.dto';

@ApiTags('Comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  @ApiOperation({ summary: 'ดึงคอมเมนต์และคำตอบกลับตามเกมและหน้าปลายทาง' })
  findAll(@Query() query: QueryCommentDto) {
    return this.commentsService.findComments(query);
  }

  @Post()
  @ApiOperation({ summary: 'โพสต์คอมเมนต์หรือตอบกลับคอมเมนต์' })
  create(@Body() dto: CreateCommentDto) {
    return this.commentsService.create(dto);
  }

  @Post(':id/like')
  @ApiOperation({ summary: 'กดถูกใจคอมเมนต์' })
  like(@Param('id', ParseUUIDPipe) id: string) {
    return this.commentsService.like(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'ลบคอมเมนต์' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.commentsService.remove(id);
  }
}
