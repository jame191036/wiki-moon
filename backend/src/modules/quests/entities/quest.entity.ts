import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { QuestType, Season } from '../../../common/enums/wiki.enums';
import { Game } from '../../games/entities/game.entity';
import { Npc } from '../../npcs/entities/npc.entity';
import { Item } from '../../items/entities/item.entity';

@Entity('quests')
@Unique(['gameId', 'slug'])
export class Quest extends BaseEntity {
  @Index()
  @Column({ name: 'game_id', type: 'uuid' })
  gameId: string;

  @ManyToOne(() => Game, (game) => game.quests, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Game;

  @Column({ length: 140 })
  slug: string;

  @Column({ name: 'title_th', length: 220 })
  titleTh: string;

  @Column({ name: 'title_en', length: 220 })
  titleEn: string;

  @Column({
    type: 'enum',
    enum: QuestType,
    default: QuestType.QUEST,
  })
  type: QuestType;

  @Column({
    type: 'enum',
    enum: Season,
    default: Season.ALL,
  })
  season: Season;

  @Column({ type: 'varchar', length: 220, nullable: true })
  day: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  location: string | null;

  @Column({ type: 'text' })
  conditions: string;

  @Column({ type: 'jsonb', default: [] })
  steps: string[];

  @Column({ type: 'text' })
  reward: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ default: false })
  missable: boolean;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;

  @Column({ name: 'related_npc_id', type: 'uuid', nullable: true })
  relatedNpcId: string | null;

  @ManyToOne(() => Npc, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'related_npc_id' })
  relatedNpc: Npc | null;

  @Column({ name: 'related_item_id', type: 'uuid', nullable: true })
  relatedItemId: string | null;

  @ManyToOne(() => Item, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'related_item_id' })
  relatedItem: Item | null;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>;
}
