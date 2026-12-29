import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { NpcRole, Season } from '../../../common/enums/wiki.enums';
import { Game } from '../../games/entities/game.entity';
import { NpcItemPreference } from './npc-item-preference.entity';

export interface NpcScheduleSlot {
  time: string;
  days: string;
  weather?: string;
  location: string;
  note?: string;
}

@Entity('npcs')
@Unique(['gameId', 'slug'])
export class Npc extends BaseEntity {
  @Index()
  @Column({ name: 'game_id', type: 'uuid' })
  gameId: string;

  @ManyToOne(() => Game, (game) => game.npcs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Game;

  @Column({ length: 140 })
  slug: string;

  @Column({ name: 'name_th', length: 160 })
  nameTh: string;

  @Column({ name: 'name_en', length: 160 })
  nameEn: string;

  @Column({
    type: 'enum',
    enum: NpcRole,
    default: NpcRole.VILLAGER,
  })
  role: NpcRole;

  @Column({
    name: 'birthday_season',
    type: 'enum',
    enum: Season,
    nullable: true,
  })
  birthdaySeason: Season | null;

  @Column({ name: 'birthday_day', type: 'int', nullable: true })
  birthdayDay: number | null;

  @Column({ length: 200 })
  location: string;

  @Column({ type: 'varchar', length: 220, nullable: true })
  family: string | null;

  @Column({ name: 'rival_name', type: 'varchar', length: 160, nullable: true })
  rivalName: string | null;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'heart_events_summary', type: 'text', nullable: true })
  heartEventsSummary: string | null;

  @Column({ type: 'jsonb', default: [] })
  schedule: NpcScheduleSlot[];

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>;

  @OneToMany(() => NpcItemPreference, (pref) => pref.npc, { cascade: true })
  preferences: NpcItemPreference[];
}
