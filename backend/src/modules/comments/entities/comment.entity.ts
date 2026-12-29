import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { CommentTargetType } from '../../../common/enums/wiki.enums';
import { Game } from '../../games/entities/game.entity';

@Entity('comments')
@Index(['gameId', 'targetType', 'targetKey'])
export class Comment extends BaseEntity {
  @Index()
  @Column({ name: 'game_id', type: 'uuid' })
  gameId: string;

  @ManyToOne(() => Game, (game) => game.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Game;

  @Column({
    name: 'target_type',
    type: 'enum',
    enum: CommentTargetType,
    default: CommentTargetType.GAME,
  })
  targetType: CommentTargetType;

  @Column({ name: 'target_key', length: 160 })
  targetKey: string;

  @Column({ name: 'author_name', length: 80 })
  authorName: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId: string | null;

  @ManyToOne(() => Comment, (comment) => comment.replies, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: Comment | null;

  @OneToMany(() => Comment, (comment) => comment.parent)
  replies: Comment[];

  @Column({ name: 'likes_count', type: 'int', default: 0 })
  likesCount: number;

  @Column({ name: 'is_pinned', default: false })
  isPinned: boolean;
}
