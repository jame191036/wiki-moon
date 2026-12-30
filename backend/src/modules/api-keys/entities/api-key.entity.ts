import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum ApiKeyStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  REVOKED = 'REVOKED',
}

@Entity('api_keys')
export class ApiKey extends BaseEntity {
  @Column({ length: 120 })
  name: string;

  @Index()
  @Column({ name: 'owner_email', length: 180 })
  ownerEmail: string;

  @Column({ type: 'text' })
  purpose: string;

  @Column({ name: 'key_prefix', type: 'varchar', length: 24, nullable: true })
  keyPrefix: string | null;

  @Index({ unique: true, where: '"key_hash" IS NOT NULL' })
  @Column({
    name: 'key_hash',
    type: 'varchar',
    length: 128,
    nullable: true,
    select: false,
  })
  keyHash: string | null;

  @Index()
  @Column({ type: 'enum', enum: ApiKeyStatus, default: ApiKeyStatus.PENDING })
  status: ApiKeyStatus;

  @Column({ name: 'rate_limit_per_min', type: 'int', default: 60 })
  rateLimitPerMin: number;

  @Column({ name: 'requests_count', type: 'int', default: 0 })
  requestsCount: number;

  @Column({ name: 'last_used_at', type: 'timestamptz', nullable: true })
  lastUsedAt: Date | null;

  @Column({ name: 'approved_by', type: 'varchar', length: 80, nullable: true })
  approvedBy: string | null;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  note: string | null;
}
