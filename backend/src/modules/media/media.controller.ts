import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MediaService, type UploadedImageFile } from './media.service';

@ApiTags('Media (Images)')
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ตรวจสอบสถานะระบบเก็บรูปภาพ (Supabase Storage / Local)' })
  getStatus() {
    return this.mediaService.getStatus();
  }

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        folder: {
          type: 'string',
          enum: ['games', 'npcs', 'items', 'quests', 'general'],
        },
      },
      required: ['file'],
    },
  })
  @ApiOperation({
    summary: '[Admin] อัปโหลดรูปภาพไปยัง Supabase Storage (หรือ Local Fallback)',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadImage(
    @UploadedFile() file: UploadedImageFile,
    @Body('folder') folder?: string,
  ) {
    return this.mediaService.uploadImage(file, folder);
  }
}
