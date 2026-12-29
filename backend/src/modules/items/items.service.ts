import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Item } from './entities/item.entity';
import { Game } from '../games/entities/game.entity';
import { CreateItemDto, QueryItemDto, UpdateItemDto } from './dto/item.dto';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemRepo: Repository<Item>,
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
  ) {}

  async findByGameSlug(gameSlug: string, query: QueryItemDto) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 100;

    const qb = this.itemRepo
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.npcPreferences', 'pref')
      .leftJoinAndSelect('pref.npc', 'npc')
      .where('item.game_id = :gameId', { gameId: game.id });

    if (query.category) {
      qb.andWhere('item.category = :category', { category: query.category });
    }
    if (query.season) {
      qb.andWhere('item.season = :season', { season: query.season });
    }
    if (query.search) {
      qb.andWhere(
        '(item.name_th ILIKE :search OR item.name_en ILIKE :search OR item.description ILIKE :search OR item.obtain_method ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    qb.orderBy('item.category', 'ASC')
      .addOrderBy('item.season', 'ASC')
      .addOrderBy('item.name_en', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { game, total, page, limit, data };
  }

  async findOneBySlug(gameSlug: string, itemSlug: string) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const item = await this.itemRepo.findOne({
      where: { gameId: game.id, slug: itemSlug },
      relations: ['npcPreferences', 'npcPreferences.npc'],
    });
    if (!item) {
      throw new NotFoundException(`ไม่พบไอเทม '${itemSlug}'`);
    }
    return { game, item };
  }

  async create(dto: CreateItemDto): Promise<Item> {
    const entity = this.itemRepo.create(dto);
    return this.itemRepo.save(entity);
  }

  async update(id: string, dto: UpdateItemDto): Promise<Item> {
    const item = await this.itemRepo.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException(`ไม่พบไอเทม ID '${id}'`);
    }
    Object.assign(item, dto);
    return this.itemRepo.save(item);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.itemRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบไอเทม ID '${id}'`);
    }
    return { deleted: true };
  }
}
