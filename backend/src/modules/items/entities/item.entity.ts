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
import { ItemCategory, Season } from '../../../common/enums/wiki.enums';
import { Game } from '../../games/entities/game.entity';
import { NpcItemPreference } from '../../npcs/entities/npc-item-preference.entity';

@Entity('items')
@Unique(['gameId', 'slug'])
export class Item extends BaseEntity {
  @Index()
  @Column({ name: 'game_id', type: 'uuid' })
  gameId: string;

  @ManyToOne(() => Game, (game) => game.items, { onDelete: 'CASCADE' })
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
    enum: ItemCategory,
    default: ItemCategory.CROP,
  })
  category: ItemCategory;

  @Column({
    type: 'enum',
    enum: Season,
    default: Season.ALL,
  })
  season: Season;

  @Column({ name: 'buy_price', type: 'int', nullable: true })
  buyPrice: number | null;

  @Column({ name: 'sell_price', type: 'int', nullable: true })
  sellPrice: number | null;

  @Column({ name: 'growth_days', type: 'int', nullable: true })
  growthDays: number | null;

  @Column({ name: 'regrow_days', type: 'int', nullable: true })
  regrowDays: number | null;

  @Column({ name: 'obtain_method', type: 'text' })
  obtainMethod: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>;

  @OneToMany(() => NpcItemPreference, (pref) => pref.item)
  npcPreferences: NpcItemPreference[];
}
