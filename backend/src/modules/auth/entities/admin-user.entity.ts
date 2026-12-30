import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum AdminRole {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
}

@Entity('admin_users')
export class AdminUser extends BaseEntity {
  @Column({ unique: true, length: 60 })
  username: string;

  @Column({ name: 'display_name', length: 120 })
  displayName: string;

  @Column({ name: 'password_hash', length: 255, select: false })
  passwordHash: string;

  @Column({ type: 'enum', enum: AdminRole, default: AdminRole.ADMIN })
  role: AdminRole;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  lastLoginAt: Date | null;
}
