import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Game } from '../../games/entities/game.entity';

@Entity('recipes')
@Unique(['gameId', 'slug'])
export class Recipe extends BaseEntity {
  @Index()
  @Column({ name: 'game_id', type: 'uuid' })
  gameId: string;

  @ManyToOne(() => Game, (game) => game.recipes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Game;

  @Column({ length: 140 })
  slug: string;

  @Column({ name: 'name_th', length: 180 })
  nameTh: string;

  @Column({ name: 'name_en', length: 180 })
  nameEn: string;

  @Column({ type: 'jsonb', default: [] })
  ingredients: string[];

  @Column({ type: 'jsonb', default: [] })
  utensils: string[];

  @Column({ name: 'how_to_unlock', type: 'text' })
  howToUnlock: string;

  @Column({ type: 'text' })
  effect: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>;
}
