import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Game } from './entities/game.entity';
import { CreateGameDto, UpdateGameDto } from './dto/game.dto';
import { Guide } from '../guides/entities/guide.entity';
import { Item } from '../items/entities/item.entity';
import { Npc } from '../npcs/entities/npc.entity';
import { Quest } from '../quests/entities/quest.entity';
import { Location } from '../locations/entities/location.entity';
import { Recipe } from '../recipes/entities/recipe.entity';
import { Comment } from '../comments/entities/comment.entity';

@Injectable()
export class GamesService {
  constructor(
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
    @InjectRepository(Guide)
    private readonly guideRepo: Repository<Guide>,
    @InjectRepository(Item)
    private readonly itemRepo: Repository<Item>,
    @InjectRepository(Npc)
    private readonly npcRepo: Repository<Npc>,
    @InjectRepository(Quest)
    private readonly questRepo: Repository<Quest>,
    @InjectRepository(Location)
    private readonly locationRepo: Repository<Location>,
    @InjectRepository(Recipe)
    private readonly recipeRepo: Repository<Recipe>,
    @InjectRepository(Comment)
    private readonly commentRepo: Repository<Comment>,
  ) {}

  async findAll() {
    const games = await this.gameRepo.find({
      where: { isPublished: true },
      order: { createdAt: 'ASC' },
    });

    return Promise.all(
      games.map(async (game) => {
        const counts = await this.getCounts(game.id);
        return { ...game, counts };
      }),
    );
  }

  async findBySlug(slug: string): Promise<Game> {
    const game = await this.gameRepo.findOne({ where: { slug } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม '${slug}'`);
    }
    return game;
  }

  async getOverviewBySlug(slug: string) {
    const game = await this.findBySlug(slug);
    const [guides, counts] = await Promise.all([
      this.guideRepo.find({
        where: { gameId: game.id, isPublished: true },
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
        select: [
          'id',
          'slug',
          'title',
          'summary',
          'category',
          'icon',
          'sortOrder',
          'linkedRoute',
        ],
      }),
      this.getCounts(game.id),
    ]);

    return {
      ...game,
      counts,
      guides,
    };
  }

  async create(dto: CreateGameDto): Promise<Game> {
    const existing = await this.gameRepo.findOne({ where: { slug: dto.slug } });
    if (existing) {
      throw new ConflictException(`Game slug '${dto.slug}' ถูกใช้งานแล้ว`);
    }
    const entity = this.gameRepo.create(dto);
    return this.gameRepo.save(entity);
  }

  async update(id: string, dto: UpdateGameDto): Promise<Game> {
    const game = await this.gameRepo.findOne({ where: { id } });
    if (!game) {
      throw new NotFoundException(`ไม่พบเกม ID '${id}'`);
    }
    Object.assign(game, dto);
    return this.gameRepo.save(game);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const result = await this.gameRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`ไม่พบเกม ID '${id}'`);
    }
    return { deleted: true };
  }

  private async getCounts(gameId: string) {
    const [guides, items, npcs, quests, locations, recipes, comments] =
      await Promise.all([
        this.guideRepo.count({ where: { gameId, isPublished: true } }),
        this.itemRepo.count({ where: { gameId } }),
        this.npcRepo.count({ where: { gameId } }),
        this.questRepo.count({ where: { gameId } }),
        this.locationRepo.count({ where: { gameId } }),
        this.recipeRepo.count({ where: { gameId } }),
        this.commentRepo.count({ where: { gameId } }),
      ]);
    return { guides, items, npcs, quests, locations, recipes, comments };
  }
}
