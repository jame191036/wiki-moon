import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { ChangePasswordDto, LoginDto } from './dto/auth.dto';
import { AdminJwtPayload, JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentAdmin } from './decorators/current-admin.decorator';
import { SkipApiKey } from '../api-keys/decorators/public-api.decorator';

@ApiTags('Auth (Admin)')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @SkipApiKey()
  @Throttle({ default: { ttl: 60000, limit: 8 } })
  @ApiOperation({ summary: 'เข้าสู่ระบบแอดมินเพื่อรับ JWT Access Token' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'ตรวจสอบสถานะและข้อมูลแอดมินที่เข้าสู่ระบบอยู่' })
  getProfile(@CurrentAdmin() admin?: AdminJwtPayload) {
    if (!admin) {
      throw new UnauthorizedException('ไม่พบข้อมูลผู้ใช้');
    }
    return this.authService.getProfile(admin.sub);
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'เปลี่ยนรหัสผ่านบัญชีแอดมินที่เข้าสู่ระบบอยู่' })
  changePassword(
    @Body() dto: ChangePasswordDto,
    @CurrentAdmin() admin?: AdminJwtPayload,
  ) {
    if (!admin) {
      throw new UnauthorizedException('ไม่พบข้อมูลผู้ใช้');
    }
    return this.authService.changePassword(admin.sub, dto);
  }
}
