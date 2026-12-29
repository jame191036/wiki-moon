import type {
  CommentTargetType,
  Game,
  GameCalendarResponse,
  GameLocation,
  GameOverview,
  GlobalSearchResponse,
  Guide,
  GuideSummary,
  Item,
  Npc,
  Quest,
  Recipe,
  WikiComment,
} from '@/types/wiki';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    cache: 'no-store',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export async function getGames(): Promise<Game[]> {
  return apiFetch<Game[]>('/games');
}

export async function getGameOverview(slug: string): Promise<GameOverview> {
  return apiFetch<GameOverview>(`/games/${slug}`);
}

export async function getGuideDetail(
  gameSlug: string,
  guideSlug: string,
): Promise<{
  game: Game;
  guide: Guide;
  toc: GuideSummary[];
  previous: GuideSummary | null;
  next: GuideSummary | null;
}> {
  return apiFetch(`/games/${gameSlug}/guides/${guideSlug}`);
}

export async function getItems(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Item[] }> {
  return apiFetch(`/games/${gameSlug}/items?limit=200`);
}

export async function getNpcs(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Npc[] }> {
  return apiFetch(`/games/${gameSlug}/npcs?limit=200`);
}

export async function getNpcDetail(
  gameSlug: string,
  npcSlug: string,
): Promise<{ game: Game; npc: Npc }> {
  return apiFetch(`/games/${gameSlug}/npcs/${npcSlug}`);
}

export async function getQuests(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Quest[] }> {
  return apiFetch(`/games/${gameSlug}/quests?limit=200`);
}

export async function getLocations(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: GameLocation[] }> {
  return apiFetch(`/games/${gameSlug}/locations`);
}

export async function getRecipes(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Recipe[] }> {
  return apiFetch(`/games/${gameSlug}/recipes`);
}

export async function getComments(params: {
  game: string;
  targetType?: CommentTargetType;
  targetKey?: string;
}): Promise<{ total: number; threads: number; data: WikiComment[] }> {
  const qs = new URLSearchParams({ game: params.game });
  if (params.targetType) qs.set('targetType', params.targetType);
  if (params.targetKey) qs.set('targetKey', params.targetKey);
  return apiFetch(`/comments?${qs.toString()}`);
}

export async function createComment(payload: {
  gameId: string;
  targetType: CommentTargetType;
  targetKey: string;
  authorName: string;
  content: string;
  parentId?: string;
}): Promise<WikiComment> {
  return apiFetch<WikiComment>('/comments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function likeComment(id: string): Promise<WikiComment> {
  return apiFetch<WikiComment>(`/comments/${id}/like`, {
    method: 'POST',
  });
}

export async function globalSearch(params: {
  q: string;
  game?: string;
  limit?: number;
}): Promise<GlobalSearchResponse> {
  const qs = new URLSearchParams({ q: params.q });
  if (params.game) qs.set('game', params.game);
  if (params.limit) qs.set('limit', String(params.limit));
  return apiFetch<GlobalSearchResponse>(`/search?${qs.toString()}`);
}

export async function getGameCalendar(
  slug: string,
): Promise<GameCalendarResponse> {
  return apiFetch<GameCalendarResponse>(`/games/${slug}/calendar`);
}
