import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Guide } from '../../guides/entities/guide.entity';
import { Item } from '../../items/entities/item.entity';
import { Npc } from '../../npcs/entities/npc.entity';
import { Quest } from '../../quests/entities/quest.entity';
import { Location } from '../../locations/entities/location.entity';
import { Recipe } from '../../recipes/entities/recipe.entity';
import { Comment } from '../../comments/entities/comment.entity';

@Entity('games')
export class Game extends BaseEntity {
  @Column({ unique: true, length: 120 })
  slug: string;

  @Column({ name: 'title_en', length: 180 })
  titleEn: string;

  @Column({ name: 'title_th', length: 180 })
  titleTh: string;

  @Column({ length: 100 })
  platform: string;

  @Column({ name: 'release_year', type: 'int', nullable: true })
  releaseYear: number | null;

  @Column({ length: 100, default: 'Simulation / RPG' })
  genre: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'cover_image', type: 'varchar', length: 500, nullable: true })
  coverImage: string | null;

  @Column({ name: 'banner_image', type: 'varchar', length: 500, nullable: true })
  bannerImage: string | null;

  @Column({ name: 'accent_color', length: 30, default: '#2f855a' })
  accentColor: string;

  @Column({ name: 'is_published', default: true })
  isPublished: boolean;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>;

  @OneToMany(() => Guide, (guide) => guide.game)
  guides: Guide[];

  @OneToMany(() => Item, (item) => item.game)
  items: Item[];

  @OneToMany(() => Npc, (npc) => npc.game)
  npcs: Npc[];

  @OneToMany(() => Quest, (quest) => quest.game)
  quests: Quest[];

  @OneToMany(() => Location, (location) => location.game)
  locations: Location[];

  @OneToMany(() => Recipe, (recipe) => recipe.game)
  recipes: Recipe[];

  @OneToMany(() => Comment, (comment) => comment.game)
  comments: Comment[];
}
