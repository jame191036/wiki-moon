import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Guide } from './entities/guide.entity';
import { Game } from '../games/entities/game.entity';
import { CreateGuideDto, QueryGuideDto, UpdateGuideDto } from './dto/guide.dto';

@Injectable()
export class GuidesService {
  constructor(
    @InjectRepository(Guide)
    private readonly guideRepo: Repository<Guide>,
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
  ) {}

  async findByGameSlug(gameSlug: string, query: QueryGuideDto) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const qb = this.guideRepo
      .createQueryBuilder('guide')
      .where('guide.game_id = :gameId', { gameId: game.id })
      .andWhere('guide.is_published = true');

    if (query.category) {
      qb.andWhere('guide.category = :category', { category: query.category });
    }
    if (query.search) {
      qb.andWhere(
        '(guide.title ILIKE :search OR guide.summary ILIKE :search OR guide.content ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    qb.orderBy('guide.sortOrder', 'ASC').addOrderBy('guide.createdAt', 'ASC');

    const data = await qb.getMany();
    return { game, total: data.length, data };
  }

  async findAllForAdmin(gameSlug: string) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }
    const data = await this.guideRepo.find({
      where: { gameId: game.id },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
    return { game, total: data.length, data };
  }

  async findOneBySlug(gameSlug: string, guideSlug: string) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const guide = await this.guideRepo.findOne({
      where: { gameId: game.id, slug: guideSlug },
    });
    if (!guide) {
      throw new NotFoundException(`ไม่พบบทสรุป '${guideSlug}'`);
    }

    const allGuides = await this.guideRepo.find({
      where: { gameId: game.id, isPublished: true },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
      select: ['id', 'slug', 'title', 'category', 'icon', 'sortOrder', 'linkedRoute'],
    });

    const currentIndex = allGuides.findIndex((g) => g.id === guide.id);
    return {
      game,
      guide,
      toc: allGuides,
      previous: currentIndex > 0 ? allGuides[currentIndex - 1] : null,
      next:
        currentIndex >= 0 && currentIndex < allGuides.length - 1
          ? allGuides[currentIndex + 1]
          : null,
    };
  }

  async create(dto: CreateGuideDto): Promise<Guide> {
    const entity = this.guideRepo.create(dto);
    return this.guideRepo.save(entity);
  }

  async update(id: string, dto: UpdateGuideDto): Promise<Guide> {
    const guide = await this.guideRepo.findOne({ where: { id } });
    if (!guide) {
      throw new NotFoundException(`ไม่พบบทสรุป ID '${id}'`);
    }
    Object.assign(guide, dto);
    return this.guideRepo.save(guide);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.guideRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบบทสรุป ID '${id}'`);
    }
    return { deleted: true };
  }
}
