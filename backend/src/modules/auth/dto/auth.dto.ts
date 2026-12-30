import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ description: 'ชื่อผู้ใช้แอดมิน', example: '' })
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อผู้ใช้' })
  @MaxLength(60)
  username: string;

  @ApiProperty({ description: 'รหัสผ่าน', example: '' })
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกรหัสผ่าน' })
  @MinLength(4)
  @MaxLength(128)
  password: string;
}

export class ChangePasswordDto {
  @ApiProperty({ description: 'รหัสผ่านเดิม' })
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกรหัสผ่านเดิม' })
  currentPassword: string;

  @ApiProperty({ description: 'รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)' })
  @IsString()
  @MinLength(6, { message: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' })
  @MaxLength(128)
  newPassword: string;
}
