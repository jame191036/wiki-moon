import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { GuideCategory } from '../../../common/enums/wiki.enums';
import { Game } from '../../games/entities/game.entity';

@Entity('guides')
@Unique(['gameId', 'slug'])
export class Guide extends BaseEntity {
  @Index()
  @Column({ name: 'game_id', type: 'uuid' })
  gameId: string;

  @ManyToOne(() => Game, (game) => game.guides, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Game;

  @Column({ length: 140 })
  slug: string;

  @Column({ length: 220 })
  title: string;

  @Column({ type: 'text' })
  summary: string;

  @Column({
    type: 'enum',
    enum: GuideCategory,
    default: GuideCategory.GETTING_STARTED,
  })
  category: GuideCategory;

  @Column({ length: 40, default: 'book' })
  icon: string;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'linked_route', type: 'varchar', length: 120, nullable: true })
  linkedRoute: string | null;

  @Column({ name: 'is_published', default: true })
  isPublished: boolean;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>;
}
