import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quest } from './entities/quest.entity';
import { Game } from '../games/entities/game.entity';
import {
  CreateQuestDto,
  QueryQuestDto,
  UpdateQuestDto,
} from './dto/quest.dto';

@Injectable()
export class QuestsService {
  constructor(
    @InjectRepository(Quest)
    private readonly questRepo: Repository<Quest>,
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
  ) {}

  async findByGameSlug(gameSlug: string, query: QueryQuestDto) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 100;

    const qb = this.questRepo
      .createQueryBuilder('quest')
      .leftJoinAndSelect('quest.relatedNpc', 'relatedNpc')
      .leftJoinAndSelect('quest.relatedItem', 'relatedItem')
      .where('quest.game_id = :gameId', { gameId: game.id });

    if (query.type) {
      qb.andWhere('quest.type = :type', { type: query.type });
    }
    if (query.season) {
      qb.andWhere('quest.season = :season', { season: query.season });
    }
    if (query.missable !== undefined) {
      qb.andWhere('quest.missable = :missable', { missable: query.missable });
    }
    if (query.search) {
      qb.andWhere(
        '(quest.title_th ILIKE :search OR quest.title_en ILIKE :search OR quest.description ILIKE :search OR quest.conditions ILIKE :search OR quest.reward ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    qb.orderBy('quest.sort_order', 'ASC')
      .addOrderBy('quest.season', 'ASC')
      .addOrderBy('quest.title_en', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { game, total, page, limit, data };
  }

  async create(dto: CreateQuestDto): Promise<Quest> {
    const entity = this.questRepo.create(dto);
    return this.questRepo.save(entity);
  }

  async update(id: string, dto: UpdateQuestDto): Promise<Quest> {
    const quest = await this.questRepo.findOne({ where: { id } });
    if (!quest) {
      throw new NotFoundException(`ไม่พบเควสต์ ID '${id}'`);
    }
    Object.assign(quest, dto);
    return this.questRepo.save(quest);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.questRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบเควสต์ ID '${id}'`);
    }
    return { deleted: true };
  }
}
