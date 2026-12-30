export type Season = 'SPRING' | 'SUMMER' | 'FALL' | 'WINTER' | 'ALL';

export type GuideCategory =
  | 'GETTING_STARTED'
  | 'FARMING'
  | 'LIVESTOCK'
  | 'RECIPES'
  | 'LOCATIONS'
  | 'VILLAGERS'
  | 'FARM_MANAGEMENT'
  | 'ITEMS_AND_TOOLS'
  | 'EVENTS'
  | 'FESTIVALS'
  | 'ROMANCE'
  | 'CHEATS_AND_TIPS';

export type ItemCategory =
  | 'CROP'
  | 'SEED'
  | 'ANIMAL_PRODUCT'
  | 'TOOL'
  | 'UPGRADE'
  | 'FORAGE'
  | 'FISH'
  | 'DISH'
  | 'GIFT'
  | 'SPECIAL';

export type NpcRole =
  | 'BACHELORETTE'
  | 'BACHELOR'
  | 'VILLAGER'
  | 'RIVAL'
  | 'MERCHANT'
  | 'SPECIAL';

export type PreferenceLevel = 'LOVE' | 'LIKE' | 'NEUTRAL' | 'DISLIKE' | 'HATE';

export type QuestType =
  | 'QUEST'
  | 'FESTIVAL'
  | 'HEART_EVENT'
  | 'PHOTO_EVENT'
  | 'POWER_BERRY'
  | 'RANDOM_EVENT'
  | 'SECRET';

export type LocationCategory =
  | 'SHOP'
  | 'FARM'
  | 'TOWN'
  | 'NATURE'
  | 'HOUSE'
  | 'SPECIAL';

export type CommentTargetType =
  | 'GAME'
  | 'GUIDE'
  | 'ITEM'
  | 'NPC'
  | 'QUEST'
  | 'LOCATION'
  | 'RECIPE';

export interface GameCounts {
  guides: number;
  items: number;
  npcs: number;
  quests: number;
  locations: number;
  recipes: number;
  comments: number;
}

export interface Game {
  id: string;
  slug: string;
  titleEn: string;
  titleTh: string;
  platform: string;
  releaseYear: number | null;
  genre: string;
  description: string;
  coverImage: string | null;
  bannerImage: string | null;
  accentColor: string;
  isPublished: boolean;
  metadata: Record<string, unknown>;
  counts?: GameCounts;
}

export interface GuideSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: GuideCategory;
  icon: string;
  sortOrder: number;
  linkedRoute: string | null;
}

export interface Guide extends GuideSummary {
  gameId: string;
  content: string;
  isPublished: boolean;
}

export interface GameOverview extends Game {
  counts: GameCounts;
  guides: GuideSummary[];
}

export interface NpcPreferenceItem {
  id: string;
  level: PreferenceLevel;
  note: string | null;
  item?: Item;
  npc?: Npc;
}

export interface Item {
  id: string;
  gameId: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  category: ItemCategory;
  season: Season;
  buyPrice: number | null;
  sellPrice: number | null;
  growthDays: number | null;
  regrowDays: number | null;
  obtainMethod: string;
  description: string;
  imageUrl: string | null;
  metadata?: Record<string, unknown>;
  npcPreferences?: NpcPreferenceItem[];
}

export interface NpcScheduleSlot {
  time: string;
  days: string;
  weather?: string;
  location: string;
  note?: string;
}

export interface Npc {
  id: string;
  gameId: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  role: NpcRole;
  birthdaySeason: Season | null;
  birthdayDay: number | null;
  location: string;
  family: string | null;
  rivalName: string | null;
  description: string;
  heartEventsSummary: string | null;
  schedule: NpcScheduleSlot[];
  imageUrl: string | null;
  preferences?: NpcPreferenceItem[];
}

export interface Quest {
  id: string;
  gameId: string;
  slug: string;
  titleTh: string;
  titleEn: string;
  type: QuestType;
  season: Season;
  day: string | null;
  location: string | null;
  conditions: string;
  steps: string[];
  reward: string;
  description: string;
  missable: boolean;
  sortOrder: number;
  relatedNpc?: Npc | null;
  relatedItem?: Item | null;
  imageUrl?: string | null;
}

export interface GameLocation {
  id: string;
  gameId: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  category: LocationCategory;
  ownerName: string | null;
  openHours: string;
  closedDays: string;
  services: string[];
  description: string;
}

export interface Recipe {
  id: string;
  gameId: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  ingredients: string[];
  utensils: string[];
  howToUnlock: string;
  effect: string;
  notes: string | null;
}

export interface WikiComment {
  id: string;
  gameId: string;
  targetType: CommentTargetType;
  targetKey: string;
  authorName: string;
  content: string;
  parentId: string | null;
  likesCount: number;
  isPinned: boolean;
  createdAt: string;
  replies?: WikiComment[];
}

export type SearchHitType =
  | 'GUIDE'
  | 'ITEM'
  | 'NPC'
  | 'QUEST'
  | 'LOCATION'
  | 'RECIPE';

export interface SearchHit {
  id: string;
  type: SearchHitType;
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  gameSlug: string;
  gameTitle: string;
}

export interface GlobalSearchResponse {
  query: string;
  total: number;
  groups: {
    guides: SearchHit[];
    items: SearchHit[];
    npcs: SearchHit[];
    quests: SearchHit[];
    locations: SearchHit[];
    recipes: SearchHit[];
  };
}

export type CalendarSeason = Exclude<Season, 'ALL'>;

export interface CalendarBirthday {
  npcId: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  role: NpcRole;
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
  type: QuestType;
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

export interface GameCalendarResponse {
  game: Game;
  daysPerSeason: number;
  birthdays: CalendarBirthday[];
  events: CalendarEvent[];
  cropDeadlines: CalendarCropDeadline[];
  seasonalHighlights: Record<
    CalendarSeason,
    {
      questId: string;
      slug: string;
      titleTh: string;
      titleEn: string;
      type: QuestType;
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
  >;
  shops: CalendarShopSchedule[];
}
