import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Npc } from './entities/npc.entity';
import { NpcItemPreference } from './entities/npc-item-preference.entity';
import { Game } from '../games/entities/game.entity';
import { Item } from '../items/entities/item.entity';
import {
  CreateNpcDto,
  QueryNpcDto,
  UpdateNpcDto,
  UpsertNpcPreferenceDto,
} from './dto/npc.dto';

@Injectable()
export class NpcsService {
  constructor(
    @InjectRepository(Npc)
    private readonly npcRepo: Repository<Npc>,
    @InjectRepository(NpcItemPreference)
    private readonly prefRepo: Repository<NpcItemPreference>,
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
    @InjectRepository(Item)
    private readonly itemRepo: Repository<Item>,
  ) {}

  async findByGameSlug(gameSlug: string, query: QueryNpcDto) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 100;

    const qb = this.npcRepo
      .createQueryBuilder('npc')
      .leftJoinAndSelect('npc.preferences', 'pref')
      .leftJoinAndSelect('pref.item', 'item')
      .where('npc.game_id = :gameId', { gameId: game.id });

    if (query.role) {
      qb.andWhere('npc.role = :role', { role: query.role });
    }
    if (query.birthdaySeason) {
      qb.andWhere('npc.birthday_season = :birthdaySeason', {
        birthdaySeason: query.birthdaySeason,
      });
    }
    if (query.search) {
      qb.andWhere(
        '(npc.name_th ILIKE :search OR npc.name_en ILIKE :search OR npc.location ILIKE :search OR npc.description ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    qb.orderBy('npc.role', 'ASC')
      .addOrderBy('npc.name_en', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { game, total, page, limit, data };
  }

  async findOneBySlug(gameSlug: string, npcSlug: string) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const npc = await this.npcRepo.findOne({
      where: { gameId: game.id, slug: npcSlug },
      relations: ['preferences', 'preferences.item'],
    });
    if (!npc) {
      throw new NotFoundException(`ไม่พบ NPC '${npcSlug}'`);
    }

    return { game, npc };
  }

  async create(dto: CreateNpcDto): Promise<Npc> {
    const entity = this.npcRepo.create(dto);
    return this.npcRepo.save(entity);
  }

  async update(id: string, dto: UpdateNpcDto): Promise<Npc> {
    const npc = await this.npcRepo.findOne({ where: { id } });
    if (!npc) {
      throw new NotFoundException(`ไม่พบ NPC ID '${id}'`);
    }
    Object.assign(npc, dto);
    return this.npcRepo.save(npc);
  }

  async upsertPreference(npcId: string, dto: UpsertNpcPreferenceDto) {
    const [npc, item] = await Promise.all([
      this.npcRepo.findOne({ where: { id: npcId } }),
      this.itemRepo.findOne({ where: { id: dto.itemId } }),
    ]);

    if (!npc) {
      throw new NotFoundException(`ไม่พบ NPC ID '${npcId}'`);
    }
    if (!item) {
      throw new NotFoundException(`ไม่พบไอเทม ID '${dto.itemId}'`);
    }

    let pref = await this.prefRepo.findOne({
      where: { npcId, itemId: dto.itemId },
    });

    if (pref) {
      pref.level = dto.level;
      pref.note = dto.note ?? null;
    } else {
      pref = this.prefRepo.create({
        npcId,
        itemId: dto.itemId,
        level: dto.level,
        note: dto.note ?? null,
      });
    }

    return this.prefRepo.save(pref);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.npcRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบ NPC ID '${id}'`);
    }
    return { deleted: true };
  }
}
