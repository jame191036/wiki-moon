import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { Game } from '../games/entities/game.entity';
import { CreateCommentDto, QueryCommentDto } from './dto/comment.dto';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepo: Repository<Comment>,
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
  ) {}

  async findComments(query: QueryCommentDto) {
    const game = UUID_REGEX.test(query.game)
      ? await this.gameRepo.findOne({ where: { id: query.game } })
      : await this.gameRepo.findOne({ where: { slug: query.game } });

    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${query.game}'`);
    }

    const where: Record<string, unknown> = {
      gameId: game.id,
      parentId: IsNull(),
    };

    if (query.targetType) {
      where.targetType = query.targetType;
    }
    if (query.targetKey) {
      where.targetKey = query.targetKey;
    }

    const rootComments = await this.commentRepo.find({
      where,
      relations: ['replies'],
      order: {
        isPinned: 'DESC',
        createdAt: 'DESC',
      },
    });

    const formatted = rootComments.map((comment) => ({
      ...comment,
      replies: (comment.replies ?? []).sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      ),
    }));

    const totalReplies = formatted.reduce(
      (sum, item) => sum + item.replies.length,
      0,
    );

    return {
      total: formatted.length + totalReplies,
      threads: formatted.length,
      data: formatted,
    };
  }

  async create(dto: CreateCommentDto): Promise<Comment> {
    const game = await this.gameRepo.findOne({ where: { id: dto.gameId } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม ID '${dto.gameId}'`);
    }

    if (dto.parentId) {
      const parent = await this.commentRepo.findOne({
        where: { id: dto.parentId, gameId: dto.gameId },
      });
      if (!parent) {
        throw new BadRequestException('ไม่พบคอมเมนต์หลักที่ต้องการตอบกลับ');
      }
      if (parent.parentId) {
        throw new BadRequestException('รองรับการตอบกลับซ้อนกัน 1 ระดับเท่านั้น');
      }
    }

    const comment = this.commentRepo.create({
      gameId: dto.gameId,
      targetType: dto.targetType,
      targetKey: dto.targetKey.trim(),
      authorName: dto.authorName.trim(),
      content: dto.content.trim(),
      parentId: dto.parentId ?? null,
    });

    return this.commentRepo.save(comment);
  }

  async like(id: string): Promise<Comment> {
    const comment = await this.commentRepo.findOne({ where: { id } });
    if (!comment) {
      throw new NotFoundException(`ไม่พบคอมเมนต์ ID '${id}'`);
    }
    comment.likesCount += 1;
    return this.commentRepo.save(comment);
  }

  async findRecentForAdmin(gameSlug?: string) {
    const qb = this.commentRepo
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.game', 'game')
      .orderBy('comment.isPinned', 'DESC')
      .addOrderBy('comment.createdAt', 'DESC')
      .take(150);

    if (gameSlug) {
      qb.where('game.slug = :gameSlug', { gameSlug });
    }

    const data = await qb.getMany();
    return { total: data.length, data };
  }

  async togglePin(id: string): Promise<Comment> {
    const comment = await this.commentRepo.findOne({ where: { id } });
    if (!comment) {
      throw new NotFoundException(`ไม่พบคอมเมนต์ ID '${id}'`);
    }
    comment.isPinned = !comment.isPinned;
    return this.commentRepo.save(comment);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.commentRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบคอมเมนต์ ID '${id}'`);
    }
    return { deleted: true };
  }
}
