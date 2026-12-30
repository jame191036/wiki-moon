import { CLIENT_PROXY_BASE_URL } from '@/lib/api';
import type {
  Game,
  GameLocation,
  Guide,
  Item,
  Npc,
  Quest,
  Recipe,
  WikiComment,
} from '@/types/wiki';

const TOKEN_STORAGE_KEY = 'wiki-moon:admin-token';

export interface AdminApiKeyRow {
  id: string;
  name: string;
  ownerEmail: string;
  purpose: string;
  keyPrefix: string | null;
  status: 'PENDING' | 'ACTIVE' | 'REVOKED';
  rateLimitPerMin: number;
  requestsCount: number;
  lastUsedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  note: string | null;
  createdAt: string;
}

export interface AdminUserProfile {
  id: string;
  username: string;
  displayName: string;
  role: 'ADMIN' | 'EDITOR';
  lastLoginAt: string | null;
}

export interface AdminCommentRow extends WikiComment {
  game?: {
    id: string;
    slug: string;
    titleEn: string;
    titleTh: string;
  };
}

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAdminToken(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function adminFetch<T>(
  path: string,
  init: RequestInit = {},
  requireAuth = true,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) ?? {}),
  };

  if (requireAuth) {
    const token = getAdminToken();
    if (!token) {
      throw new Error('กรุณาเข้าสู่ระบบแอดมินก่อนใช้งาน');
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${CLIENT_PROXY_BASE_URL}${path}`, {
    cache: 'no-store',
    ...init,
    headers,
  });

  if (res.status === 401 && requireAuth) {
    clearAdminToken();
    throw new Error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบแอดมินใหม่อีกครั้ง');
  }

  if (!res.ok) {
    let message = `API Error ${res.status}`;
    try {
      const json = (await res.json()) as {
        message?: string | string[];
      };
      if (Array.isArray(json.message)) {
        message = json.message.join(', ');
      } else if (typeof json.message === 'string') {
        message = json.message;
      }
    } catch {
      const text = await res.text().catch(() => '');
      if (text) message = text;
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

// =========================================================================
// Auth
// =========================================================================
export async function adminLogin(username: string, password: string) {
  const res = await adminFetch<{
    accessToken: string;
    tokenType: string;
    user: AdminUserProfile;
  }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    },
    false,
  );
  setAdminToken(res.accessToken);
  return res;
}

export async function adminGetMe(): Promise<AdminUserProfile> {
  return adminFetch<AdminUserProfile>('/auth/me');
}

export async function adminChangePassword(
  currentPassword: string,
  newPassword: string,
) {
  return adminFetch<{ updated: boolean; message: string }>(
    '/auth/change-password',
    {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    },
  );
}

// =========================================================================
// Games
// =========================================================================
export async function adminGetGames(): Promise<Game[]> {
  return adminFetch<Game[]>('/games/admin/all');
}

export async function adminCreateGame(payload: Record<string, unknown>) {
  return adminFetch<Game>('/games', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateGame(
  id: string,
  payload: Record<string, unknown>,
) {
  return adminFetch<Game>(`/games/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteGame(id: string) {
  return adminFetch<{ deleted: true }>(`/games/${id}`, { method: 'DELETE' });
}

// =========================================================================
// Guides
// =========================================================================
export async function adminGetGuides(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Guide[] }> {
  return adminFetch(`/guides/admin/${gameSlug}`);
}

export async function adminCreateGuide(payload: Record<string, unknown>) {
  return adminFetch<Guide>('/guides', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateGuide(
  id: string,
  payload: Record<string, unknown>,
) {
  return adminFetch<Guide>(`/guides/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteGuide(id: string) {
  return adminFetch<{ deleted: true }>(`/guides/${id}`, { method: 'DELETE' });
}

// =========================================================================
// Items
// =========================================================================
export async function adminGetItems(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Item[] }> {
  return adminFetch(`/games/${gameSlug}/items?limit=200`);
}

export async function adminCreateItem(payload: Record<string, unknown>) {
  return adminFetch<Item>('/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateItem(
  id: string,
  payload: Record<string, unknown>,
) {
  return adminFetch<Item>(`/items/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteItem(id: string) {
  return adminFetch<{ deleted: true }>(`/items/${id}`, { method: 'DELETE' });
}

// =========================================================================
// NPCs
// =========================================================================
export async function adminGetNpcs(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Npc[] }> {
  return adminFetch(`/games/${gameSlug}/npcs?limit=200`);
}

export async function adminCreateNpc(payload: Record<string, unknown>) {
  return adminFetch<Npc>('/npcs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateNpc(
  id: string,
  payload: Record<string, unknown>,
) {
  return adminFetch<Npc>(`/npcs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteNpc(id: string) {
  return adminFetch<{ deleted: true }>(`/npcs/${id}`, { method: 'DELETE' });
}

// =========================================================================
// Quests
// =========================================================================
export async function adminGetQuests(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Quest[] }> {
  return adminFetch(`/games/${gameSlug}/quests?limit=200`);
}

export async function adminCreateQuest(payload: Record<string, unknown>) {
  return adminFetch<Quest>('/quests', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateQuest(
  id: string,
  payload: Record<string, unknown>,
) {
  return adminFetch<Quest>(`/quests/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteQuest(id: string) {
  return adminFetch<{ deleted: true }>(`/quests/${id}`, { method: 'DELETE' });
}

// =========================================================================
// Locations
// =========================================================================
export async function adminGetLocations(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: GameLocation[] }> {
  return adminFetch(`/games/${gameSlug}/locations`);
}

export async function adminCreateLocation(payload: Record<string, unknown>) {
  return adminFetch<GameLocation>('/locations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateLocation(
  id: string,
  payload: Record<string, unknown>,
) {
  return adminFetch<GameLocation>(`/locations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteLocation(id: string) {
  return adminFetch<{ deleted: true }>(`/locations/${id}`, {
    method: 'DELETE',
  });
}

// =========================================================================
// Recipes
// =========================================================================
export async function adminGetRecipes(
  gameSlug: string,
): Promise<{ game: Game; total: number; data: Recipe[] }> {
  return adminFetch(`/games/${gameSlug}/recipes`);
}

export async function adminCreateRecipe(payload: Record<string, unknown>) {
  return adminFetch<Recipe>('/recipes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateRecipe(
  id: string,
  payload: Record<string, unknown>,
) {
  return adminFetch<Recipe>(`/recipes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteRecipe(id: string) {
  return adminFetch<{ deleted: true }>(`/recipes/${id}`, { method: 'DELETE' });
}

// =========================================================================
// Comment Moderation
// =========================================================================
export async function adminGetRecentComments(
  gameSlug?: string,
): Promise<{ total: number; data: AdminCommentRow[] }> {
  const qs = gameSlug ? `?game=${encodeURIComponent(gameSlug)}` : '';
  return adminFetch(`/comments/admin/recent${qs}`);
}

export async function adminTogglePinComment(id: string) {
  return adminFetch<WikiComment>(`/comments/${id}/pin`, { method: 'PATCH' });
}

export async function adminDeleteComment(id: string) {
  return adminFetch<{ deleted: true }>(`/comments/${id}`, {
    method: 'DELETE',
  });
}

// =========================================================================
// API Key Management (Admin)
// =========================================================================
export async function adminGetApiKeys(): Promise<{
  total: number;
  data: AdminApiKeyRow[];
}> {
  return adminFetch('/api-keys/admin');
}

export async function adminCreateApiKey(payload: {
  name: string;
  ownerEmail: string;
  purpose: string;
  rateLimitPerMin?: number;
  note?: string;
}): Promise<{
  apiKey: AdminApiKeyRow;
  plainTextKey: string;
  warning: string;
}> {
  return adminFetch('/api-keys/admin', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminApproveApiKey(
  id: string,
  payload: { rateLimitPerMin?: number; note?: string } = {},
): Promise<{
  apiKey: AdminApiKeyRow;
  plainTextKey: string;
  warning: string;
}> {
  return adminFetch(`/api-keys/admin/${id}/approve`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminRevokeApiKey(id: string) {
  return adminFetch<AdminApiKeyRow>(`/api-keys/admin/${id}/revoke`, {
    method: 'PATCH',
  });
}

export async function adminDeleteApiKey(id: string) {
  return adminFetch<{ deleted: true }>(`/api-keys/admin/${id}`, {
    method: 'DELETE',
  });
}

// =========================================================================
// Media Upload (Supabase Storage / Local Fallback)
// =========================================================================
export async function adminGetMediaStatus(): Promise<{
  provider: 'supabase' | 'local';
  bucket: string;
  maxSizeMb: number;
  allowedTypes: string[];
}> {
  return adminFetch('/media/status');
}

export async function adminUploadImage(
  file: File,
  folder: 'games' | 'npcs' | 'items' | 'quests' | 'general' = 'general',
): Promise<{
  url: string;
  path: string;
  provider: 'supabase' | 'local';
  size: number;
  mimeType: string;
}> {
  const token = getAdminToken();
  if (!token) {
    throw new Error('กรุณาเข้าสู่ระบบแอดมินก่อนอัปโหลดรูปภาพ');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const res = await fetch(`${CLIENT_PROXY_BASE_URL}/media/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (res.status === 401) {
    clearAdminToken();
    throw new Error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบแอดมินใหม่');
  }

  if (!res.ok) {
    let message = `อัปโหลดไม่สำเร็จ (${res.status})`;
    try {
      const json = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(json.message)) message = json.message.join(', ');
      else if (typeof json.message === 'string') message = json.message;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }

  return res.json();
}
