import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Game } from '../games/entities/game.entity';
import { Guide } from '../guides/entities/guide.entity';
import { Item } from '../items/entities/item.entity';
import { Npc } from '../npcs/entities/npc.entity';
import { Quest } from '../quests/entities/quest.entity';
import { Location } from '../locations/entities/location.entity';
import { Recipe } from '../recipes/entities/recipe.entity';
import { GlobalSearchQueryDto } from './dto/search-query.dto';

export interface SearchHit {
  id: string;
  type: 'GUIDE' | 'ITEM' | 'NPC' | 'QUEST' | 'LOCATION' | 'RECIPE';
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  gameSlug: string;
  gameTitle: string;
}

@Injectable()
export class SearchService {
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
  ) {}

  async globalSearch(query: GlobalSearchQueryDto) {
    const raw = query.q.trim();
    const pattern = `%${raw}%`;
    const limit = query.limit ?? 6;

    let gameIdFilter: string | null = null;
    if (query.game) {
      const targetGame = await this.gameRepo.findOne({
        where: { slug: query.game },
      });
      if (!targetGame) {
        return {
          query: raw,
          total: 0,
          groups: {
            guides: [],
            items: [],
            npcs: [],
            quests: [],
            locations: [],
            recipes: [],
          },
        };
      }
      gameIdFilter = targetGame.id;
    }

    const guideQb = this.guideRepo
      .createQueryBuilder('g')
      .innerJoinAndSelect('g.game', 'game')
      .where('g.is_published = true')
      .andWhere(
        '(g.title ILIKE :pattern OR g.summary ILIKE :pattern OR g.content ILIKE :pattern)',
        { pattern },
      )
      .orderBy('g.sort_order', 'ASC')
      .take(limit);

    const itemQb = this.itemRepo
      .createQueryBuilder('i')
      .innerJoinAndSelect('i.game', 'game')
      .where(
        '(i.name_th ILIKE :pattern OR i.name_en ILIKE :pattern OR i.description ILIKE :pattern OR i.obtain_method ILIKE :pattern)',
        { pattern },
      )
      .orderBy('i.name_en', 'ASC')
      .take(limit);

    const npcQb = this.npcRepo
      .createQueryBuilder('n')
      .innerJoinAndSelect('n.game', 'game')
      .where(
        '(n.name_th ILIKE :pattern OR n.name_en ILIKE :pattern OR n.location ILIKE :pattern OR n.description ILIKE :pattern)',
        { pattern },
      )
      .orderBy('n.role', 'ASC')
      .addOrderBy('n.name_en', 'ASC')
      .take(limit);

    const questQb = this.questRepo
      .createQueryBuilder('q')
      .innerJoinAndSelect('q.game', 'game')
      .where(
        '(q.title_th ILIKE :pattern OR q.title_en ILIKE :pattern OR q.description ILIKE :pattern OR q.conditions ILIKE :pattern OR q.reward ILIKE :pattern)',
        { pattern },
      )
      .orderBy('q.sort_order', 'ASC')
      .take(limit);

    const locQb = this.locationRepo
      .createQueryBuilder('l')
      .innerJoinAndSelect('l.game', 'game')
      .where(
        '(l.name_th ILIKE :pattern OR l.name_en ILIKE :pattern OR l.owner_name ILIKE :pattern OR l.description ILIKE :pattern OR CAST(l.services AS text) ILIKE :pattern)',
        { pattern },
      )
      .orderBy('l.name_en', 'ASC')
      .take(limit);

    const recQb = this.recipeRepo
      .createQueryBuilder('r')
      .innerJoinAndSelect('r.game', 'game')
      .where(
        '(r.name_th ILIKE :pattern OR r.name_en ILIKE :pattern OR r.how_to_unlock ILIKE :pattern OR CAST(r.ingredients AS text) ILIKE :pattern)',
        { pattern },
      )
      .orderBy('r.name_en', 'ASC')
      .take(limit);

    if (gameIdFilter) {
      guideQb.andWhere('g.game_id = :gameId', { gameId: gameIdFilter });
      itemQb.andWhere('i.game_id = :gameId', { gameId: gameIdFilter });
      npcQb.andWhere('n.game_id = :gameId', { gameId: gameIdFilter });
      questQb.andWhere('q.game_id = :gameId', { gameId: gameIdFilter });
      locQb.andWhere('l.game_id = :gameId', { gameId: gameIdFilter });
      recQb.andWhere('r.game_id = :gameId', { gameId: gameIdFilter });
    }

    const [guides, items, npcs, quests, locations, recipes] = await Promise.all([
      guideQb.getMany(),
      itemQb.getMany(),
      npcQb.getMany(),
      questQb.getMany(),
      locQb.getMany(),
      recQb.getMany(),
    ]);

    const groups = {
      guides: guides.map<SearchHit>((g) => ({
        id: g.id,
        type: 'GUIDE',
        title: g.title,
        subtitle: g.summary,
        badge: `บทที่ ${g.sortOrder}`,
        href: `/games/${g.game.slug}/guides/${g.slug}`,
        gameSlug: g.game.slug,
        gameTitle: g.game.titleEn,
      })),
      items: items.map<SearchHit>((i) => ({
        id: i.id,
        type: 'ITEM',
        title: `${i.nameTh} (${i.nameEn})`,
        subtitle: i.obtainMethod,
        badge: i.sellPrice !== null ? `ขาย ${i.sellPrice}G` : i.category,
        href: `/games/${i.game.slug}/items?q=${encodeURIComponent(i.nameTh)}`,
        gameSlug: i.game.slug,
        gameTitle: i.game.titleEn,
      })),
      npcs: npcs.map<SearchHit>((n) => ({
        id: n.id,
        type: 'NPC',
        title: `${n.nameTh} (${n.nameEn})`,
        subtitle: n.location,
        badge:
          n.birthdaySeason && n.birthdayDay
            ? `เกิด ${n.birthdayDay} ${n.birthdaySeason}`
            : n.role,
        href: `/games/${n.game.slug}/npcs/${n.slug}`,
        gameSlug: n.game.slug,
        gameTitle: n.game.titleEn,
      })),
      quests: quests.map<SearchHit>((q) => ({
        id: q.id,
        type: 'QUEST',
        title: q.titleTh,
        subtitle: q.reward,
        badge: q.day ?? q.type,
        href: `/games/${q.game.slug}/quests?q=${encodeURIComponent(q.titleTh)}`,
        gameSlug: q.game.slug,
        gameTitle: q.game.titleEn,
      })),
      locations: locations.map<SearchHit>((l) => ({
        id: l.id,
        type: 'LOCATION',
        title: `${l.nameTh} (${l.nameEn})`,
        subtitle: `เปิด ${l.openHours} • ${l.closedDays}`,
        badge: l.category,
        href: `/games/${l.game.slug}/locations?q=${encodeURIComponent(l.nameTh)}`,
        gameSlug: l.game.slug,
        gameTitle: l.game.titleEn,
      })),
      recipes: recipes.map<SearchHit>((r) => ({
        id: r.id,
        type: 'RECIPE',
        title: `${r.nameTh} (${r.nameEn})`,
        subtitle: r.howToUnlock,
        badge: `${r.ingredients.length} วัตถุดิบ`,
        href: `/games/${r.game.slug}/recipes?q=${encodeURIComponent(r.nameTh)}`,
        gameSlug: r.game.slug,
        gameTitle: r.game.titleEn,
      })),
    };

    const total =
      groups.guides.length +
      groups.items.length +
      groups.npcs.length +
      groups.quests.length +
      groups.locations.length +
      groups.recipes.length;

    return {
      query: raw,
      total,
      groups,
    };
  }
}
