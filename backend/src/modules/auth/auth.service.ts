import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdminUser } from './entities/admin-user.entity';
import { ChangePasswordDto, LoginDto } from './dto/auth.dto';
import { hashPassword, verifyPassword } from './utils/password.util';
import { AdminJwtPayload } from './guards/jwt-auth.guard';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AdminUser)
    private readonly adminRepo: Repository<AdminUser>,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const username = dto.username.trim().toLowerCase();
    const user = await this.adminRepo
      .createQueryBuilder('admin')
      .addSelect('admin.passwordHash')
      .where('LOWER(admin.username) = :username', { username })
      .getOne();

    if (!user || !user.isActive || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }

    user.lastLoginAt = new Date();
    await this.adminRepo.save(user);

    const payload: AdminJwtPayload = {
      sub: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      tokenType: 'Bearer',
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
        lastLoginAt: user.lastLoginAt,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.adminRepo.findOne({
      where: { id: userId, isActive: true },
    });
    if (!user) {
      throw new UnauthorizedException('ไม่พบบัญชีผู้ดูแลระบบ');
    }

    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      lastLoginAt: user.lastLoginAt,
    };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.adminRepo
      .createQueryBuilder('admin')
      .addSelect('admin.passwordHash')
      .where('admin.id = :id', { id: userId })
      .getOne();

    if (!user || !user.isActive) {
      throw new UnauthorizedException('ไม่พบบัญชีผู้ดูแลระบบ');
    }

    if (!verifyPassword(dto.currentPassword, user.passwordHash)) {
      throw new BadRequestException('รหัสผ่านเดิมไม่ถูกต้อง');
    }

    user.passwordHash = hashPassword(dto.newPassword);
    await this.adminRepo.save(user);

    return { updated: true, message: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว' };
  }
}
