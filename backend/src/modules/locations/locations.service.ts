import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from './entities/location.entity';
import { Game } from '../games/entities/game.entity';
import {
  CreateLocationDto,
  QueryLocationDto,
  UpdateLocationDto,
} from './dto/location.dto';

@Injectable()
export class LocationsService {
  constructor(
    @InjectRepository(Location)
    private readonly locationRepo: Repository<Location>,
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
  ) {}

  async findByGameSlug(gameSlug: string, query: QueryLocationDto) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const qb = this.locationRepo
      .createQueryBuilder('location')
      .where('location.game_id = :gameId', { gameId: game.id });

    if (query.category) {
      qb.andWhere('location.category = :category', { category: query.category });
    }
    if (query.search) {
      qb.andWhere(
        '(location.name_th ILIKE :search OR location.name_en ILIKE :search OR location.owner_name ILIKE :search OR location.description ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    qb.orderBy('location.category', 'ASC').addOrderBy('location.name_en', 'ASC');
    const data = await qb.getMany();
    return { game, total: data.length, data };
  }

  async create(dto: CreateLocationDto): Promise<Location> {
    const entity = this.locationRepo.create(dto);
    return this.locationRepo.save(entity);
  }

  async update(id: string, dto: UpdateLocationDto): Promise<Location> {
    const location = await this.locationRepo.findOne({ where: { id } });
    if (!location) {
      throw new NotFoundException(`ไม่พบสถานที่ ID '${id}'`);
    }
    Object.assign(location, dto);
    return this.locationRepo.save(location);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.locationRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบสถานที่ ID '${id}'`);
    }
    return { deleted: true };
  }
}
