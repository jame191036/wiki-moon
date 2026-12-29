import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { LocationCategory } from '../../../common/enums/wiki.enums';
import { Game } from '../../games/entities/game.entity';

@Entity('locations')
@Unique(['gameId', 'slug'])
export class Location extends BaseEntity {
  @Index()
  @Column({ name: 'game_id', type: 'uuid' })
  gameId: string;

  @ManyToOne(() => Game, (game) => game.locations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Game;

  @Column({ length: 140 })
  slug: string;

  @Column({ name: 'name_th', length: 180 })
  nameTh: string;

  @Column({ name: 'name_en', length: 180 })
  nameEn: string;

  @Column({
    type: 'enum',
    enum: LocationCategory,
    default: LocationCategory.SHOP,
  })
  category: LocationCategory;

  @Column({ name: 'owner_name', type: 'varchar', length: 160, nullable: true })
  ownerName: string | null;

  @Column({ name: 'open_hours', length: 160 })
  openHours: string;

  @Column({ name: 'closed_days', length: 160 })
  closedDays: string;

  @Column({ type: 'jsonb', default: [] })
  services: string[];

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>;
}
