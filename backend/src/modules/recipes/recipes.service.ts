import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recipe } from './entities/recipe.entity';
import { Game } from '../games/entities/game.entity';
import {
  CreateRecipeDto,
  QueryRecipeDto,
  UpdateRecipeDto,
} from './dto/recipe.dto';

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe)
    private readonly recipeRepo: Repository<Recipe>,
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
  ) {}

  async findByGameSlug(gameSlug: string, query: QueryRecipeDto) {
    const game = await this.gameRepo.findOne({ where: { slug: gameSlug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${gameSlug}'`);
    }

    const qb = this.recipeRepo
      .createQueryBuilder('recipe')
      .where('recipe.game_id = :gameId', { gameId: game.id });

    if (query.search) {
      qb.andWhere(
        '(recipe.name_th ILIKE :search OR recipe.name_en ILIKE :search OR recipe.how_to_unlock ILIKE :search OR recipe.effect ILIKE :search OR CAST(recipe.ingredients AS text) ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    qb.orderBy('recipe.name_en', 'ASC');
    const data = await qb.getMany();
    return { game, total: data.length, data };
  }

  async create(dto: CreateRecipeDto): Promise<Recipe> {
    const entity = this.recipeRepo.create(dto);
    return this.recipeRepo.save(entity);
  }

  async update(id: string, dto: UpdateRecipeDto): Promise<Recipe> {
    const recipe = await this.recipeRepo.findOne({ where: { id } });
    if (!recipe) {
      throw new NotFoundException(`ไม่พบสูตรอาหาร ID '${id}'`);
    }
    Object.assign(recipe, dto);
    return this.recipeRepo.save(recipe);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.recipeRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบสูตรอาหาร ID '${id}'`);
    }
    return { deleted: true };
  }
}
