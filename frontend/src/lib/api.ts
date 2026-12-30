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

export const CLIENT_PROXY_BASE_URL = '/api/wiki';

function getServerApiBase(): string {
  return (
    process.env.API_SERVER_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:4000/api'
  ).replace(/\/$/, '');
}

function getServerInternalApiKey(): string {
  return process.env.WIKI_INTERNAL_API_KEY || 'wm-internal-dev-key-change-me';
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const isServer = typeof window === 'undefined';
  const baseUrl = isServer ? getServerApiBase() : CLIENT_PROXY_BASE_URL;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) ?? {}),
  };

  if (isServer && !headers['x-api-key'] && !headers['X-API-Key']) {
    headers['x-api-key'] = getServerInternalApiKey();
  }

  const res = await fetch(`${baseUrl}${path}`, {
    cache: 'no-store',
    ...init,
    headers,
  });

  if (!res.ok) {
    let message = `API ${res.status}: ${res.statusText}`;
    try {
      const json = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(json.message)) {
        message = json.message.join(', ');
      } else if (typeof json.message === 'string') {
        message = json.message;
      }
    } catch {
      const text = await res.text().catch(() => '');
      if (text) message = `API ${res.status}: ${text}`;
    }
    throw new Error(message);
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

export interface ApiKeyStatusItem {
  id: string;
  name: string;
  status: 'PENDING' | 'ACTIVE' | 'REVOKED';
  keyPrefix: string | null;
  rateLimitPerMin: number;
  requestsCount: number;
  lastUsedAt: string | null;
  approvedAt: string | null;
  note: string | null;
  createdAt: string;
}

export async function requestApiKey(payload: {
  name: string;
  ownerEmail: string;
  purpose: string;
}): Promise<{
  id: string;
  name: string;
  ownerEmail: string;
  status: 'PENDING';
  createdAt: string;
  message: string;
}> {
  return apiFetch('/api-keys/request', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function checkApiKeyStatus(email: string): Promise<{
  email: string;
  total: number;
  data: ApiKeyStatusItem[];
}> {
  const qs = new URLSearchParams({ email });
  return apiFetch(`/api-keys/status?${qs.toString()}`);
}

export async function verifyDeveloperApiKey(rawKey: string): Promise<{
  valid: boolean;
  owner: { id: string; name: string; keyPrefix: string | null };
  message: string;
}> {
  return apiFetch('/api-keys/verify', {
    headers: {
      'x-api-key': rawKey.trim(),
    },
  });
}
