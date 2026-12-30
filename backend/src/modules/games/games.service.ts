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
import { ItemCategory, PreferenceLevel, Season } from '../../common/enums/wiki.enums';

type CalendarSeason = Exclude<Season, Season.ALL>;

export interface CalendarBirthday {
  npcId: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  role: string;
  season: CalendarSeason;
  day: number;
  location: string;
  lovedGifts: string[];
}

export interface CalendarEvent {
  questId: string;
  slug: string;
  titleTh: string;
  titleEn: string;
  type: string;
  season: CalendarSeason;
  day: number;
  dayLabel: string;
  scope: 'FIXED' | 'WINDOW';
  isReminder: boolean;
  years: number[];
  yearBadge: string;
  slotNote: string | null;
  relatedNpcNameTh: string | null;
  relatedNpcSlug: string | null;
  location: string | null;
  conditions: string;
  reward: string;
  missable: boolean;
}

export interface CalendarCropDeadline {
  itemId: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  season: CalendarSeason;
  lastPlantDay: number;
  growthDays: number;
  regrowDays: number | null;
  sellPrice: number | null;
}

interface MetadataCalendarSlot {
  season: CalendarSeason;
  days: number[];
  scope?: 'FIXED' | 'WINDOW';
  years?: number[];
  note?: string;
}

export interface CalendarShopSchedule {
  id: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  openHours: string;
  closedDays: string;
  closedWeekdays: number[];
  closedSeasons: CalendarSeason[];
}

const THAI_SEASON_KEYWORDS: [string, CalendarSeason][] = [
  ['ใบไม้ผลิ', Season.SPRING],
  ['spring', Season.SPRING],
  ['ฤดูร้อน', Season.SUMMER],
  ['summer', Season.SUMMER],
  ['ใบไม้ร่วง', Season.FALL],
  ['fall', Season.FALL],
  ['ฤดูหนาว', Season.WINTER],
  ['winter', Season.WINTER],
];

const WEEKDAY_KEYWORDS: [string, number][] = [
  ['อาทิตย์', 0],
  ['จันทร์', 1],
  ['อังคาร', 2],
  ['พุธ', 3],
  ['พฤหัสบดี', 4],
  ['พฤหัส', 4],
  ['ศุกร์', 5],
  ['เสาร์', 6],
];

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

  async findAllForAdmin() {
    const games = await this.gameRepo.find({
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

  async getCalendarBySlug(slug: string) {
    const game = await this.findBySlug(slug);
    const [npcs, quests, locations, crops] = await Promise.all([
      this.npcRepo.find({
        where: { gameId: game.id },
        relations: ['preferences', 'preferences.item'],
        order: { birthdayDay: 'ASC', nameEn: 'ASC' },
      }),
      this.questRepo.find({
        where: { gameId: game.id },
        relations: ['relatedNpc'],
        order: { sortOrder: 'ASC' },
      }),
      this.locationRepo.find({
        where: { gameId: game.id },
        order: { nameEn: 'ASC' },
      }),
      this.itemRepo.find({
        where: { gameId: game.id, category: ItemCategory.CROP },
        order: { growthDays: 'DESC', nameEn: 'ASC' },
      }),
    ]);

    const birthdays: CalendarBirthday[] = npcs
      .filter(
        (n) =>
          n.birthdaySeason &&
          n.birthdaySeason !== Season.ALL &&
          n.birthdayDay !== null,
      )
      .map((n) => ({
        npcId: n.id,
        slug: n.slug,
        nameTh: n.nameTh,
        nameEn: n.nameEn,
        role: n.role,
        season: n.birthdaySeason as CalendarSeason,
        day: n.birthdayDay as number,
        location: n.location,
        lovedGifts: (n.preferences ?? [])
          .filter((p) => p.level === PreferenceLevel.LOVE && p.item)
          .map((p) => `${p.item.nameTh} (${p.item.nameEn})`),
      }));

    const events: CalendarEvent[] = [];
    const seasonalHighlights: Record<
      CalendarSeason,
      {
        questId: string;
        slug: string;
        titleTh: string;
        titleEn: string;
        type: string;
        dayLabel: string;
        years: number[];
        yearBadge: string;
        location: string | null;
        description: string;
        conditions: string;
        steps: string[];
        reward: string;
        missable: boolean;
      }[]
    > = {
      [Season.SPRING]: [],
      [Season.SUMMER]: [],
      [Season.FALL]: [],
      [Season.WINTER]: [],
    };

    for (const q of quests) {
      const questYears = this.extractYears(q.metadata);
      const questYearBadge = this.formatYearBadge(questYears);
      const isReminder = Boolean(q.metadata && q.metadata.isReminder === true);
      const explicitSlots = this.extractMetadataCalendarSlots(q.metadata);
      if (explicitSlots.length > 0) {
        for (const slot of explicitSlots) {
          const slotYears =
            Array.isArray(slot.years) && slot.years.length > 0
              ? slot.years
              : questYears;
          const slotYearBadge = this.formatYearBadge(slotYears);
          for (const d of slot.days) {
            if (d < 1 || d > 30) continue;
            events.push({
              questId: q.id,
              slug: q.slug,
              titleTh: q.titleTh,
              titleEn: q.titleEn,
              type: q.type,
              season: slot.season,
              day: d,
              dayLabel: q.day ?? '',
              scope: slot.scope ?? 'FIXED',
              isReminder,
              years: slotYears,
              yearBadge: slotYearBadge,
              slotNote: slot.note ?? null,
              relatedNpcNameTh: q.relatedNpc?.nameTh ?? null,
              relatedNpcSlug: q.relatedNpc?.slug ?? null,
              location: q.location,
              conditions: q.conditions,
              reward: q.reward,
              missable: q.missable,
            });
          }
        }
        const windowSeasons = new Set(
          explicitSlots
            .filter((s) => s.scope === 'WINDOW')
            .map((s) => s.season),
        );
        for (const ws of windowSeasons) {
          seasonalHighlights[ws].push({
            questId: q.id,
            slug: q.slug,
            titleTh: q.titleTh,
            titleEn: q.titleEn,
            type: q.type,
            dayLabel: q.day ?? 'หลายวันในฤดูนี้',
            years: questYears,
            yearBadge: questYearBadge,
            location: q.location,
            description: q.description,
            conditions: q.conditions,
            steps: q.steps ?? [],
            reward: q.reward,
            missable: q.missable,
          });
        }
        continue;
      }

      const parsedSlots = this.parseQuestCalendarSlots(q.day, q.season);
      if (parsedSlots.length > 0) {
        for (const slot of parsedSlots) {
          events.push({
            questId: q.id,
            slug: q.slug,
            titleTh: q.titleTh,
            titleEn: q.titleEn,
            type: q.type,
            season: slot.season,
            day: slot.day,
            dayLabel: q.day ?? '',
            scope: 'FIXED',
            isReminder,
            years: questYears,
            yearBadge: questYearBadge,
            slotNote: null,
            relatedNpcNameTh: q.relatedNpc?.nameTh ?? null,
            relatedNpcSlug: q.relatedNpc?.slug ?? null,
            location: q.location,
            conditions: q.conditions,
            reward: q.reward,
            missable: q.missable,
          });
        }
      } else if (q.season !== Season.ALL) {
        seasonalHighlights[q.season].push({
          questId: q.id,
          slug: q.slug,
          titleTh: q.titleTh,
          titleEn: q.titleEn,
          type: q.type,
          dayLabel: q.day ?? 'ตลอดฤดู',
          years: questYears,
          yearBadge: questYearBadge,
          location: q.location,
          description: q.description,
          conditions: q.conditions,
          steps: q.steps ?? [],
          reward: q.reward,
          missable: q.missable,
        });
      }
    }

    const cropDeadlines: CalendarCropDeadline[] = crops
      .filter(
        (c) =>
          c.season !== Season.ALL &&
          c.season !== Season.WINTER &&
          c.growthDays !== null &&
          c.growthDays > 0 &&
          c.growthDays < 30 &&
          !c.obtainMethod.includes('เรือนกระจก'),
      )
      .map((c) => ({
        itemId: c.id,
        slug: c.slug,
        nameTh: c.nameTh,
        nameEn: c.nameEn,
        season: c.season as CalendarSeason,
        lastPlantDay: 30 - (c.growthDays as number),
        growthDays: c.growthDays as number,
        regrowDays: c.regrowDays,
        sellPrice: c.sellPrice,
      }));

    const shops: CalendarShopSchedule[] = locations.map((loc) => ({
      id: loc.id,
      slug: loc.slug,
      nameTh: loc.nameTh,
      nameEn: loc.nameEn,
      openHours: loc.openHours,
      closedDays: loc.closedDays,
      closedWeekdays: this.parseClosedWeekdays(loc.closedDays),
      closedSeasons: this.parseClosedSeasons(loc.closedDays),
    }));

    return {
      game,
      daysPerSeason: 30,
      birthdays,
      events,
      cropDeadlines,
      seasonalHighlights,
      shops,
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

  private extractYears(
    metadata: Record<string, unknown> | null | undefined,
  ): number[] {
    if (metadata && Array.isArray(metadata.years) && metadata.years.length > 0) {
      return (metadata.years as unknown[])
        .map(Number)
        .filter((n) => Number.isInteger(n) && n >= 1)
        .sort((a, b) => a - b);
    }
    return [1, 2, 3];
  }

  private formatYearBadge(years: number[]): string {
    if (years.length >= 3) return 'ทุกปี (ปี 1+)';
    if (years.length === 1) return `เฉพาะปีที่ ${years[0]}`;
    if (years[0] === 2 && years[years.length - 1] === 3) return 'ปีที่ 2 เป็นต้นไป';
    return `ปีที่ ${years[0]}–${years[years.length - 1]}`;
  }

  private extractMetadataCalendarSlots(
    metadata: Record<string, unknown> | null | undefined,
  ): MetadataCalendarSlot[] {
    if (!metadata || !Array.isArray(metadata.calendarSlots)) return [];
    return (metadata.calendarSlots as MetadataCalendarSlot[]).filter(
      (slot) =>
        slot &&
        typeof slot.season === 'string' &&
        Array.isArray(slot.days) &&
        slot.days.length > 0,
    );
  }

  private parseQuestCalendarSlots(
    dayText: string | null,
    fallbackSeason: Season,
  ): { season: CalendarSeason; day: number }[] {
    if (!dayText || fallbackSeason === Season.ALL) return [];
    const results: { season: CalendarSeason; day: number }[] = [];
    const segments = dayText.split('/');

    for (const seg of segments) {
      const lower = seg.toLowerCase();
      let season: CalendarSeason | null = null;
      for (const [kw, s] of THAI_SEASON_KEYWORDS) {
        if (lower.includes(kw)) {
          season = s;
          break;
        }
      }
      if (!season) {
        season = fallbackSeason;
      }

      // Ignore time strings like 12:00 - 17:00 and year numbers like ปีที่ 1–2
      const cleaned = seg
        .replace(/\d{1,2}:\d{2}/g, '')
        .replace(/ปีที่\s*\d+(?:\s*[–-]\s*\d+)?/g, '');

      const rangeMatch = cleaned.match(/(\d{1,2})\s*[–-]\s*(\d{1,2})/);
      if (rangeMatch) {
        const start = Number(rangeMatch[1]);
        const end = Number(rangeMatch[2]);
        if (start >= 1 && end <= 30 && start <= end) {
          for (let d = start; d <= end; d += 1) {
            results.push({ season, day: d });
          }
          continue;
        }
      }

      const singleMatch = cleaned.match(/\b(\d{1,2})\b/);
      if (singleMatch) {
        const dayNum = Number(singleMatch[1]);
        if (dayNum >= 1 && dayNum <= 30) {
          results.push({ season, day: dayNum });
        }
      }
    }

    return results;
  }

  private parseClosedWeekdays(closedDays: string): number[] {
    if (!closedDays || closedDays.includes('เปิดทุกวัน') || closedDays.includes('ไม่มีวันหยุด')) {
      return [];
    }
    const found = new Set<number>();
    for (const [kw, dayIdx] of WEEKDAY_KEYWORDS) {
      if (closedDays.includes(kw)) {
        found.add(dayIdx);
      }
    }
    return Array.from(found).sort((a, b) => a - b);
  }

  private parseClosedSeasons(closedDays: string): CalendarSeason[] {
    if (!closedDays) return [];
    const found = new Set<CalendarSeason>();
    const lower = closedDays.toLowerCase();
    for (const [kw, s] of THAI_SEASON_KEYWORDS) {
      if (lower.includes(kw)) {
        found.add(s);
      }
    }
    return Array.from(found);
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
