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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiKeysService } from './api-keys.service';
import {
  ApproveApiKeyDto,
  CreateAdminApiKeyDto,
  QueryApiKeyStatusDto,
  RequestApiKeyDto,
} from './dto/api-key.dto';
import { SkipApiKey } from './decorators/public-api.decorator';
import { AdminJwtPayload, JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator';

@ApiTags('API Keys')
@Controller('api-keys')
export class ApiKeysController {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Post('request')
  @SkipApiKey()
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  @ApiOperation({ summary: 'ส่งคำขอใช้งาน API Key (รออนุมัติจากแอดมิน)' })
  submitRequest(@Body() dto: RequestApiKeyDto) {
    return this.apiKeysService.submitRequest(dto);
  }

  @Get('status')
  @SkipApiKey()
  @Throttle({ default: { ttl: 60000, limit: 15 } })
  @ApiOperation({ summary: 'ตรวจสอบสถานะคำขอ API Key จากอีเมล' })
  checkStatus(@Query() query: QueryApiKeyStatusDto) {
    return this.apiKeysService.checkStatusByEmail(query.email);
  }

  @Get('verify')
  @ApiSecurity('api-key')
  @ApiOperation({ summary: 'ทดสอบความถูกต้องของ X-API-Key ที่แนบมาใน Header' })
  verify(
    @Req()
    req: {
      apiKeyOwner?: { id: string; name: string; keyPrefix: string | null };
    },
  ) {
    return {
      valid: true,
      owner: req.apiKeyOwner ?? {
        id: 'internal',
        name: 'Internal / Admin Access',
        keyPrefix: null,
      },
      message: 'API Key ใช้งานได้ปกติ',
    };
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ดูรายการคำขอและ API Key ทั้งหมดในระบบ' })
  findAllForAdmin() {
    return this.apiKeysService.findAllForAdmin();
  }

  @Post('admin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] สร้าง API Key ที่พร้อมใช้งานทันที' })
  createDirectly(
    @Body() dto: CreateAdminApiKeyDto,
    @CurrentAdmin() admin?: AdminJwtPayload,
  ) {
    return this.apiKeysService.createDirectlyByAdmin(
      dto,
      admin?.username ?? 'admin',
    );
  }

  @Post('admin/:id/approve')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] อนุมัติคำขอและออก API Key ใหม่' })
  approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApproveApiKeyDto,
    @CurrentAdmin() admin?: AdminJwtPayload,
  ) {
    return this.apiKeysService.approveRequest(
      id,
      dto,
      admin?.username ?? 'admin',
    );
  }

  @Patch('admin/:id/revoke')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] เพิกถอน (ระงับการใช้งาน) API Key' })
  revoke(@Param('id', ParseUUIDPipe) id: string) {
    return this.apiKeysService.revokeKey(id);
  }

  @Delete('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ลบรายการ API Key' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.apiKeysService.remove(id);
  }
}
