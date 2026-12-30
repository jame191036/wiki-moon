'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Trophy,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import {
  adminChangePassword,
  adminCreateGame,
  adminCreateGuide,
  adminCreateItem,
  adminCreateLocation,
  adminCreateNpc,
  adminCreateQuest,
  adminCreateRecipe,
  adminDeleteComment,
  adminDeleteGame,
  adminDeleteGuide,
  adminDeleteItem,
  adminDeleteLocation,
  adminDeleteNpc,
  adminDeleteQuest,
  adminDeleteRecipe,
  adminGetApiKeys,
  adminGetGames,
  adminGetGuides,
  adminGetItems,
  adminGetLocations,
  adminGetMe,
  adminGetNpcs,
  adminGetQuests,
  adminGetRecentComments,
  adminGetRecipes,
  adminTogglePinComment,
  adminUpdateGame,
  adminUpdateGuide,
  adminUpdateItem,
  adminUpdateLocation,
  adminUpdateNpc,
  adminUpdateQuest,
  adminUpdateRecipe,
  clearAdminToken,
  getAdminToken,
  type AdminApiKeyRow,
  type AdminCommentRow,
  type AdminUserProfile,
} from '@/lib/admin-api';
import type {
  Game,
  GameLocation,
  Guide,
  Item,
  Npc,
  Quest,
  Recipe,
} from '@/types/wiki';
import {
  ITEM_CATEGORY_LABELS,
  LOCATION_CATEGORY_LABELS,
  NPC_ROLE_LABELS,
  QUEST_TYPE_LABELS,
  SEASON_LABELS,
} from '@/lib/labels';
import { LoadingMoonPill } from '@/components/LoadingSkeletons';
import {
  AdminEntityModal,
  type EditableEntityKind,
} from '@/components/admin/AdminEntityModal';
import { AdminApiKeysPanel } from '@/components/admin/AdminApiKeysPanel';

type AdminTab =
  | 'overview'
  | 'games'
  | 'guides'
  | 'items'
  | 'npcs'
  | 'quests'
  | 'locations'
  | 'recipes'
  | 'comments'
  | 'apikeys';

const TABS: { key: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'ภาพรวม', icon: LayoutDashboard },
  { key: 'games', label: 'เกม', icon: Gamepad2 },
  { key: 'guides', label: 'บทสรุป', icon: BookOpen },
  { key: 'items', label: 'ไอเทม', icon: Package },
  { key: 'npcs', label: 'NPC', icon: Users },
  { key: 'quests', label: 'เควสต์', icon: Trophy },
  { key: 'locations', label: 'สถานที่', icon: MapPin },
  { key: 'recipes', label: 'ตำราอาหาร', icon: Utensils },
  { key: 'comments', label: 'คอมเมนต์', icon: MessageSquare },
  { key: 'apikeys', label: 'API Keys', icon: KeyRound },
];

export function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUserProfile | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGameSlug, setSelectedGameSlug] = useState<string>('');

  const [guides, setGuides] = useState<Guide[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [npcs, setNpcs] = useState<Npc[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [locations, setLocations] = useState<GameLocation[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [comments, setComments] = useState<AdminCommentRow[]>([]);
  const [apiKeys, setApiKeys] = useState<AdminApiKeyRow[]>([]);

  const [loadingData, setLoadingData] = useState(false);
  const [search, setSearch] = useState('');
  const [commentScopeAll, setCommentScopeAll] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [modalState, setModalState] = useState<{
    kind: EditableEntityKind;
    record: Record<string, unknown> | null;
  } | null>(null);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const selectedGame = useMemo(
    () => games.find((g) => g.slug === selectedGameSlug) ?? games[0] ?? null,
    [games, selectedGameSlug],
  );

  const showToast = useCallback(
    (type: 'success' | 'error', message: string) => {
      setToast({ type, message });
      window.setTimeout(() => {
        setToast((curr) => (curr?.message === message ? null : curr));
      }, 4500);
    },
    [],
  );

  // 1. Verify Admin Session
  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      router.replace('/admin/login');
      return;
    }

    adminGetMe()
      .then(async (profile) => {
        setAdmin(profile);
        const gameList = await adminGetGames();
        setGames(gameList);
        if (gameList.length > 0) {
          setSelectedGameSlug(gameList[0].slug);
        }
      })
      .catch(() => {
        clearAdminToken();
        router.replace('/admin/login');
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, [router]);

  // 2. Load tab data
  const refreshTabData = useCallback(
    async (targetTab: AdminTab, gameSlug: string) => {
      if (!admin) return;
      setLoadingData(true);
      try {
        if (targetTab === 'overview') {
          const [gameList, recentComments, keyList] = await Promise.all([
            adminGetGames(),
            adminGetRecentComments(gameSlug || undefined),
            adminGetApiKeys(),
          ]);
          setGames(gameList);
          setComments(recentComments.data);
          setApiKeys(keyList.data);
        } else if (targetTab === 'games') {
          const gameList = await adminGetGames();
          setGames(gameList);
        } else if (targetTab === 'apikeys') {
          const keyList = await adminGetApiKeys();
          setApiKeys(keyList.data);
        } else if (targetTab === 'comments') {
          const res = await adminGetRecentComments(
            commentScopeAll ? undefined : gameSlug || undefined,
          );
          setComments(res.data);
        } else if (gameSlug) {
          if (targetTab === 'guides') {
            setGuides((await adminGetGuides(gameSlug)).data);
          } else if (targetTab === 'items') {
            setItems((await adminGetItems(gameSlug)).data);
          } else if (targetTab === 'npcs') {
            setNpcs((await adminGetNpcs(gameSlug)).data);
          } else if (targetTab === 'quests') {
            setQuests((await adminGetQuests(gameSlug)).data);
          } else if (targetTab === 'locations') {
            setLocations((await adminGetLocations(gameSlug)).data);
          } else if (targetTab === 'recipes') {
            setRecipes((await adminGetRecipes(gameSlug)).data);
          }
        }
      } catch (err) {
        showToast(
          'error',
          err instanceof Error ? err.message : 'โหลดข้อมูลไม่สำเร็จ',
        );
      } finally {
        setLoadingData(false);
      }
    },
    [admin, commentScopeAll, showToast],
  );

  useEffect(() => {
    if (!authChecking && admin) {
      void refreshTabData(tab, selectedGameSlug);
    }
  }, [authChecking, admin, tab, selectedGameSlug, commentScopeAll, refreshTabData]);

  function handleLogout() {
    clearAdminToken();
    router.replace('/admin/login');
  }

  async function handleSaveEntity(
    kind: EditableEntityKind,
    payload: Record<string, unknown>,
    id?: string,
  ) {
    if (kind === 'games') {
      if (id) await adminUpdateGame(id, payload);
      else await adminCreateGame(payload);
    } else if (kind === 'guides') {
      if (id) await adminUpdateGuide(id, payload);
      else await adminCreateGuide(payload);
    } else if (kind === 'items') {
      if (id) await adminUpdateItem(id, payload);
      else await adminCreateItem(payload);
    } else if (kind === 'npcs') {
      if (id) await adminUpdateNpc(id, payload);
      else await adminCreateNpc(payload);
    } else if (kind === 'quests') {
      if (id) await adminUpdateQuest(id, payload);
      else await adminCreateQuest(payload);
    } else if (kind === 'locations') {
      if (id) await adminUpdateLocation(id, payload);
      else await adminCreateLocation(payload);
    } else if (kind === 'recipes') {
      if (id) await adminUpdateRecipe(id, payload);
      else await adminCreateRecipe(payload);
    }

    showToast('success', id ? 'บันทึกการแก้ไขเรียบร้อยแล้ว' : 'สร้างรายการใหม่เรียบร้อยแล้ว');
    const updatedGames = await adminGetGames();
    setGames(updatedGames);
    await refreshTabData(tab, selectedGameSlug);
  }

  async function handleDeleteEntity(
    kind: EditableEntityKind,
    id: string,
    label: string,
  ) {
    const ok = window.confirm(`ยืนยันการลบ "${label}" ออกจากฐานข้อมูลใช่หรือไม่?`);
    if (!ok) return;

    try {
      if (kind === 'games') await adminDeleteGame(id);
      else if (kind === 'guides') await adminDeleteGuide(id);
      else if (kind === 'items') await adminDeleteItem(id);
      else if (kind === 'npcs') await adminDeleteNpc(id);
      else if (kind === 'quests') await adminDeleteQuest(id);
      else if (kind === 'locations') await adminDeleteLocation(id);
      else if (kind === 'recipes') await adminDeleteRecipe(id);

      showToast('success', `ลบ "${label}" เรียบร้อยแล้ว`);
      const updatedGames = await adminGetGames();
      setGames(updatedGames);
      await refreshTabData(tab, selectedGameSlug);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'ลบข้อมูลไม่สำเร็จ');
    }
  }

  async function handleTogglePin(comment: AdminCommentRow) {
    try {
      await adminTogglePinComment(comment.id);
      showToast(
        'success',
        comment.isPinned ? 'ยกเลิกการปักหมุดคอมเมนต์แล้ว' : 'ปักหมุดคอมเมนต์แล้ว',
      );
      await refreshTabData(tab, selectedGameSlug);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'อัปเดตคอมเมนต์ไม่สำเร็จ');
    }
  }

  async function handleDeleteComment(comment: AdminCommentRow) {
    const ok = window.confirm(
      `ยืนยันลบคอมเมนต์ของ "${comment.authorName}" ใช่หรือไม่?`,
    );
    if (!ok) return;
    try {
      await adminDeleteComment(comment.id);
      showToast('success', 'ลบคอมเมนต์เรียบร้อยแล้ว');
      const updatedGames = await adminGetGames();
      setGames(updatedGames);
      await refreshTabData(tab, selectedGameSlug);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'ลบคอมเมนต์ไม่สำเร็จ');
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setChangingPassword(true);
    try {
      const res = await adminChangePassword(currentPassword, newPassword);
      showToast('success', res.message);
      setCurrentPassword('');
      setNewPassword('');
      setPasswordModalOpen(false);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'เปลี่ยนรหัสผ่านไม่สำเร็จ',
      );
    } finally {
      setChangingPassword(false);
    }
  }

  const q = search.trim().toLowerCase();

  const filteredGuides = useMemo(
    () =>
      guides.filter(
        (g) =>
          !q ||
          g.title.toLowerCase().includes(q) ||
          g.slug.toLowerCase().includes(q) ||
          g.summary.toLowerCase().includes(q),
      ),
    [guides, q],
  );

  const filteredItems = useMemo(
    () =>
      items.filter(
        (i) =>
          !q ||
          i.nameTh.toLowerCase().includes(q) ||
          i.nameEn.toLowerCase().includes(q) ||
          i.slug.toLowerCase().includes(q),
      ),
    [items, q],
  );

  const filteredNpcs = useMemo(
    () =>
      npcs.filter(
        (n) =>
          !q ||
          n.nameTh.toLowerCase().includes(q) ||
          n.nameEn.toLowerCase().includes(q) ||
          n.location.toLowerCase().includes(q),
      ),
    [npcs, q],
  );

  const filteredQuests = useMemo(
    () =>
      quests.filter(
        (item) =>
          !q ||
          item.titleTh.toLowerCase().includes(q) ||
          item.titleEn.toLowerCase().includes(q) ||
          item.slug.toLowerCase().includes(q),
      ),
    [quests, q],
  );

  const filteredLocations = useMemo(
    () =>
      locations.filter(
        (l) =>
          !q ||
          l.nameTh.toLowerCase().includes(q) ||
          l.nameEn.toLowerCase().includes(q) ||
          (l.ownerName ?? '').toLowerCase().includes(q),
      ),
    [locations, q],
  );

  const filteredRecipes = useMemo(
    () =>
      recipes.filter(
        (r) =>
          !q ||
          r.nameTh.toLowerCase().includes(q) ||
          r.nameEn.toLowerCase().includes(q) ||
          r.howToUnlock.toLowerCase().includes(q),
      ),
    [recipes, q],
  );

  const filteredComments = useMemo(
    () =>
      comments.filter(
        (c) =>
          !q ||
          c.authorName.toLowerCase().includes(q) ||
          c.content.toLowerCase().includes(q) ||
          c.targetKey.toLowerCase().includes(q),
      ),
    [comments, q],
  );

  if (authChecking || !admin) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center gap-4">
        <LoadingMoonPill label="กำลังตรวจสอบสิทธิ์แอดมิน..." />
      </div>
    );
  }

  const counts = selectedGame?.counts;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-5">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md rounded-xl border-2 px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs font-bold ${
            toast.type === 'success'
              ? 'bg-[#e6f3d8] border-[#4e8d32] text-[#2f5414]'
              : 'bg-[#fbe1e1] border-[#d36c6c] text-[#8e1b1b]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Admin Header */}
      <div className="almanac-card-deep p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#f5c451] border-2 border-[#4c2e16] text-[#3b2614] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-[#3b2614]">
                Wiki Moon Admin Panel
              </h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e6f3d8] text-[#2f5414] border border-[#9fc478]">
                {admin.displayName} (@{admin.username})
              </span>
            </div>
            <p className="text-xs text-[#765638] mt-1">
              จัดการเกม บทสรุป ไอเทม NPC เควสต์ สถานที่ ตำราอาหาร และตรวจสอบคอมเมนต์ผ่าน JWT Auth Guard
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {games.length > 0 && (
            <select
              value={selectedGameSlug}
              onChange={(e) => setSelectedGameSlug(e.target.value)}
              aria-label="เลือกเกมที่ต้องการจัดการ"
              className="px-3 py-2 rounded-xl border-2 border-[#5c3d22] bg-white text-xs font-bold text-[#3b2614]"
            >
              {games.map((g) => (
                <option key={g.id} value={g.slug}>
                  {g.titleEn} ({g.isPublished ? 'เผยแพร่' : 'ฉบับร่าง'})
                </option>
              ))}
            </select>
          )}
          {selectedGame && (
            <Link
              href={`/games/${selectedGame.slug}`}
              className="almanac-btn-cream px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>ดูหน้าเว็บ</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setPasswordModalOpen(true)}
            className="almanac-btn-cream px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>เปลี่ยนรหัสผ่าน</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-2 rounded-xl border-2 border-[#c96a6a] bg-[#fbe1e1] text-[#8e1b1b] hover:bg-[#f7d0d0] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="almanac-card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            const badgeCount =
              t.key === 'games'
                ? games.length
                : t.key === 'guides'
                  ? counts?.guides
                  : t.key === 'items'
                    ? counts?.items
                    : t.key === 'npcs'
                      ? counts?.npcs
                      : t.key === 'quests'
                        ? counts?.quests
                        : t.key === 'locations'
                          ? counts?.locations
                          : t.key === 'recipes'
                            ? counts?.recipes
                            : t.key === 'comments'
                              ? counts?.comments
                              : t.key === 'apikeys'
                                ? apiKeys.length
                                : undefined;

            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setTab(t.key);
                  setSearch('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#4e8d32] border-[#2f5414] text-white shadow-[2px_2px_0px_#2f5414]'
                    : 'bg-[#f5ecdc] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {badgeCount !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active
                        ? 'bg-[#2f5414]/40 text-white'
                        : 'bg-[#efe2ca] text-[#5c3d22]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {loadingData && <LoadingMoonPill label="กำลังโหลดข้อมูล..." />}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-5">
          {selectedGame && counts && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
              {[
                { key: 'guides' as AdminTab, label: 'บทสรุป', val: counts.guides, icon: BookOpen },
                { key: 'items' as AdminTab, label: 'ไอเทม', val: counts.items, icon: Package },
                { key: 'npcs' as AdminTab, label: 'NPC', val: counts.npcs, icon: Users },
                { key: 'quests' as AdminTab, label: 'เควสต์/เทศกาล', val: counts.quests, icon: Trophy },
                { key: 'locations' as AdminTab, label: 'สถานที่', val: counts.locations, icon: MapPin },
                { key: 'recipes' as AdminTab, label: 'ตำราอาหาร', val: counts.recipes, icon: Utensils },
                { key: 'comments' as AdminTab, label: 'คอมเมนต์', val: counts.comments, icon: MessageSquare },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <button
                    key={stat.key}
                    type="button"
                    onClick={() => setTab(stat.key)}
                    className="almanac-card p-4 text-left hover:-translate-y-0.5 transition-all cursor-pointer space-y-2"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#efe2ca] border border-[#cfb289] text-[#5c3d22] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-[#3b2614]">
                        {stat.val}
                      </div>
                      <div className="text-xs font-semibold text-[#765638]">
                        {stat.label}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Quick Actions + Recent Comments */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 almanac-card p-5 space-y-3.5">
              <h2 className="text-base font-bold text-[#3b2614]">
                เพิ่มข้อมูลด่วน ({selectedGame?.titleEn ?? '-'})
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { kind: 'games', label: 'เพิ่มเกมใหม่' },
                    { kind: 'guides', label: 'เพิ่มบทสรุป' },
                    { kind: 'items', label: 'เพิ่มไอเทม' },
                    { kind: 'npcs', label: 'เพิ่ม NPC' },
                    { kind: 'quests', label: 'เพิ่มเควสต์/อีเวนต์' },
                    { kind: 'locations', label: 'เพิ่มสถานที่' },
                    { kind: 'recipes', label: 'เพิ่มสูตรอาหาร' },
                  ] as { kind: EditableEntityKind; label: string }[]
                ).map((act) => (
                  <button
                    key={act.kind}
                    type="button"
                    onClick={() =>
                      setModalState({ kind: act.kind, record: null })
                    }
                    className="almanac-btn-cream px-3 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#4e8d32]" />
                    <span>{act.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 almanac-card p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#3b2614]">
                  คอมเมนต์ล่าสุด ({comments.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('comments')}
                  className="text-xs font-bold text-[#4e8d32] hover:underline cursor-pointer"
                >
                  จัดการทั้งหมด
                </button>
              </div>
              {comments.length === 0 ? (
                <div className="text-xs text-[#8b6b49] py-6 text-center">
                  ยังไม่มีคอมเมนต์ในเกมนี้
                </div>
              ) : (
                <div className="space-y-2.5">
                  {comments.slice(0, 5).map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-[#f5ecdc] border border-[#d8c19e] p-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="font-bold text-[#3b2614]">
                            {c.authorName}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#efe2ca] text-[10px] font-bold text-[#5c3d22]">
                            {c.targetType} / {c.targetKey}
                          </span>
                          {c.isPinned && (
                            <span className="px-2 py-0.5 rounded-full bg-[#fef2cf] border border-[#e5be63] text-[10px] font-bold text-[#8f4f05]">
                              ปักหมุดแล้ว
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#4a311b] line-clamp-2">
                          {c.content}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTogglePin(c)}
                          title={c.isPinned ? 'ยกเลิกปักหมุด' : 'ปักหมุด'}
                          className="p-1.5 rounded-lg bg-white border border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22] cursor-pointer"
                        >
                          {c.isPinned ? (
                            <PinOff className="w-3.5 h-3.5" />
                          ) : (
                            <Pin className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(c)}
                          title="ลบคอมเมนต์"
                          className="p-1.5 rounded-lg bg-[#fbe1e1] border border-[#e09393] text-[#8e1b1b] hover:bg-[#f7cccc] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOOLBAR FOR CRUD & COMMENTS TABS */}
      {tab !== 'overview' && tab !== 'apikeys' && (
        <div className="almanac-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหารายการในตาราง..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tab === 'comments' && (
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5c3d22] px-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={commentScopeAll}
                  onChange={(e) => setCommentScopeAll(e.target.checked)}
                  className="accent-[#4e8d32] w-4 h-4"
                />
                <span>ดูคอมเมนต์ทุกเกม</span>
              </label>
            )}
            <button
              type="button"
              onClick={() => refreshTabData(tab, selectedGameSlug)}
              className="almanac-btn-cream px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>รีเฟรช</span>
            </button>
            {tab !== 'comments' && (
              <button
                type="button"
                onClick={() =>
                  setModalState({
                    kind: tab as EditableEntityKind,
                    record: null,
                  })
                }
                className="almanac-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>เพิ่มรายการใหม่</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* GAMES TABLE */}
      {tab === 'games' && (
        <AdminTableWrapper
          headers={['ชื่อเกม (ไทย / อังกฤษ)', 'Slug / Platform', 'สถานะ', 'ข้อมูลในระบบ', 'จัดการ']}
        >
          {games
            .filter(
              (g) =>
                !q ||
                g.titleEn.toLowerCase().includes(q) ||
                g.titleTh.toLowerCase().includes(q) ||
                g.slug.toLowerCase().includes(q),
            )
            .map((g, idx) => (
              <tr key={g.id} className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'}>
                <td className="py-3 px-4">
                  <div className="font-bold text-[#3b2614]">{g.titleEn}</div>
                  <div className="text-xs text-[#765638]">{g.titleTh}</div>
                </td>
                <td className="py-3 px-4 text-xs">
                  <div className="font-mono text-[#5c3d22]">{g.slug}</div>
                  <div className="text-[#765638]">{g.platform} {g.releaseYear ? `(${g.releaseYear})` : ''}</div>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      g.isPublished
                        ? 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]'
                        : 'bg-[#efe2ca] text-[#765638] border-[#cfb289]'
                    }`}
                  >
                    {g.isPublished ? 'เผยแพร่' : 'ฉบับร่าง'}
                  </span>
                </td>
                <td className="py-3 px-4 text-xs text-[#5c3d22]">
                  {g.counts
                    ? `${g.counts.guides} บท • ${g.counts.items} ไอเทม • ${g.counts.npcs} NPC • ${g.counts.recipes} สูตร`
                    : '-'}
                </td>
                <td className="py-3 px-4">
                  <RowActions
                    onEdit={() =>
                      setModalState({
                        kind: 'games',
                        record: g as unknown as Record<string, unknown>,
                      })
                    }
                    onDelete={() => handleDeleteEntity('games', g.id, g.titleEn)}
                  />
                </td>
              </tr>
            ))}
        </AdminTableWrapper>
      )}

      {/* GUIDES TABLE */}
      {tab === 'guides' && (
        <AdminTableWrapper
          headers={['ลำดับ', 'หัวข้อบทสรุป', 'หมวดหมู่', 'สถานะ', 'จัดการ']}
        >
          {filteredGuides.map((g, idx) => (
            <tr key={g.id} className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'}>
              <td className="py-3 px-4 font-mono text-xs font-bold text-[#5c3d22]">
                #{g.sortOrder}
              </td>
              <td className="py-3 px-4">
                <div className="font-bold text-[#3b2614]">{g.title}</div>
                <div className="text-xs text-[#765638] line-clamp-1">{g.summary}</div>
              </td>
              <td className="py-3 px-4 text-xs font-semibold text-[#5c3d22]">
                {g.category}
              </td>
              <td className="py-3 px-4">
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    g.isPublished
                      ? 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]'
                      : 'bg-[#efe2ca] text-[#765638] border-[#cfb289]'
                  }`}
                >
                  {g.isPublished ? 'เผยแพร่' : 'ฉบับร่าง'}
                </span>
              </td>
              <td className="py-3 px-4">
                <RowActions
                  onEdit={() =>
                    setModalState({
                      kind: 'guides',
                      record: g as unknown as Record<string, unknown>,
                    })
                  }
                  onDelete={() => handleDeleteEntity('guides', g.id, g.title)}
                />
              </td>
            </tr>
          ))}
        </AdminTableWrapper>
      )}

      {/* ITEMS TABLE */}
      {tab === 'items' && (
        <AdminTableWrapper
          headers={['ชื่อไอเทม (ไทย / อังกฤษ)', 'หมวดหมู่', 'ฤดู', 'ซื้อ / ขาย', 'จัดการ']}
        >
          {filteredItems.map((item, idx) => (
            <tr key={item.id} className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'}>
              <td className="py-3 px-4">
                <div className="font-bold text-[#3b2614]">{item.nameTh}</div>
                <div className="text-xs text-[#765638]">{item.nameEn}</div>
              </td>
              <td className="py-3 px-4 text-xs font-semibold text-[#5c3d22]">
                {ITEM_CATEGORY_LABELS[item.category]}
              </td>
              <td className="py-3 px-4">
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${SEASON_LABELS[item.season].badge}`}
                >
                  {SEASON_LABELS[item.season].th}
                </span>
              </td>
              <td className="py-3 px-4 font-mono text-xs text-[#5c3d22]">
                {item.buyPrice ?? '-'}G / {item.sellPrice ?? '-'}G
              </td>
              <td className="py-3 px-4">
                <RowActions
                  onEdit={() =>
                    setModalState({
                      kind: 'items',
                      record: item as unknown as Record<string, unknown>,
                    })
                  }
                  onDelete={() => handleDeleteEntity('items', item.id, item.nameTh)}
                />
              </td>
            </tr>
          ))}
        </AdminTableWrapper>
      )}

      {/* NPCS TABLE */}
      {tab === 'npcs' && (
        <AdminTableWrapper
          headers={['ชื่อ NPC (ไทย / อังกฤษ)', 'บทบาท', 'วันเกิด', 'ที่อยู่หลัก', 'จัดการ']}
        >
          {filteredNpcs.map((npc, idx) => (
            <tr key={npc.id} className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'}>
              <td className="py-3 px-4">
                <div className="font-bold text-[#3b2614]">{npc.nameTh}</div>
                <div className="text-xs text-[#765638]">{npc.nameEn}</div>
              </td>
              <td className="py-3 px-4">
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${NPC_ROLE_LABELS[npc.role].badge}`}
                >
                  {NPC_ROLE_LABELS[npc.role].label}
                </span>
              </td>
              <td className="py-3 px-4 text-xs text-[#5c3d22]">
                {npc.birthdaySeason && npc.birthdayDay
                  ? `${npc.birthdayDay} ${SEASON_LABELS[npc.birthdaySeason].th}`
                  : '-'}
              </td>
              <td className="py-3 px-4 text-xs text-[#5c3d22] max-w-xs truncate">
                {npc.location}
              </td>
              <td className="py-3 px-4">
                <RowActions
                  onEdit={() =>
                    setModalState({
                      kind: 'npcs',
                      record: npc as unknown as Record<string, unknown>,
                    })
                  }
                  onDelete={() => handleDeleteEntity('npcs', npc.id, npc.nameTh)}
                />
              </td>
            </tr>
          ))}
        </AdminTableWrapper>
      )}

      {/* QUESTS TABLE */}
      {tab === 'quests' && (
        <AdminTableWrapper
          headers={['ชื่อเควสต์ / เทศกาล', 'ประเภท', 'ช่วงเวลา', 'รางวัล', 'จัดการ']}
        >
          {filteredQuests.map((quest, idx) => (
            <tr key={quest.id} className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'}>
              <td className="py-3 px-4">
                <div className="font-bold text-[#3b2614]">{quest.titleTh}</div>
                <div className="text-xs text-[#765638]">{quest.titleEn}</div>
              </td>
              <td className="py-3 px-4">
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${QUEST_TYPE_LABELS[quest.type].badge}`}
                >
                  {QUEST_TYPE_LABELS[quest.type].label}
                </span>
              </td>
              <td className="py-3 px-4 text-xs text-[#5c3d22] max-w-[180px] truncate">
                {quest.day || SEASON_LABELS[quest.season].th}
              </td>
              <td className="py-3 px-4 text-xs text-[#5c3d22] max-w-xs truncate">
                {quest.reward}
              </td>
              <td className="py-3 px-4">
                <RowActions
                  onEdit={() =>
                    setModalState({
                      kind: 'quests',
                      record: quest as unknown as Record<string, unknown>,
                    })
                  }
                  onDelete={() => handleDeleteEntity('quests', quest.id, quest.titleTh)}
                />
              </td>
            </tr>
          ))}
        </AdminTableWrapper>
      )}

      {/* LOCATIONS TABLE */}
      {tab === 'locations' && (
        <AdminTableWrapper
          headers={['ชื่อสถานที่', 'ประเภท', 'เวลาเปิด-ปิด', 'วันหยุด', 'จัดการ']}
        >
          {filteredLocations.map((loc, idx) => (
            <tr key={loc.id} className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'}>
              <td className="py-3 px-4">
                <div className="font-bold text-[#3b2614]">{loc.nameTh}</div>
                <div className="text-xs text-[#765638]">{loc.nameEn}</div>
              </td>
              <td className="py-3 px-4 text-xs font-semibold text-[#5c3d22]">
                {LOCATION_CATEGORY_LABELS[loc.category]}
              </td>
              <td className="py-3 px-4 text-xs text-[#5c3d22]">{loc.openHours}</td>
              <td className="py-3 px-4 text-xs text-[#9b2c4e] font-semibold">
                {loc.closedDays}
              </td>
              <td className="py-3 px-4">
                <RowActions
                  onEdit={() =>
                    setModalState({
                      kind: 'locations',
                      record: loc as unknown as Record<string, unknown>,
                    })
                  }
                  onDelete={() => handleDeleteEntity('locations', loc.id, loc.nameTh)}
                />
              </td>
            </tr>
          ))}
        </AdminTableWrapper>
      )}

      {/* RECIPES TABLE */}
      {tab === 'recipes' && (
        <AdminTableWrapper
          headers={['ชื่อสูตรอาหาร', 'วัตถุดิบ', 'วิธีปลดล็อก (NPC)', 'จัดการ']}
        >
          {filteredRecipes.map((rec, idx) => (
            <tr key={rec.id} className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'}>
              <td className="py-3 px-4">
                <div className="font-bold text-[#3b2614]">{rec.nameTh}</div>
                <div className="text-xs text-[#765638]">{rec.nameEn}</div>
              </td>
              <td className="py-3 px-4 text-xs text-[#5c3d22]">
                {rec.ingredients.join(', ')}
              </td>
              <td className="py-3 px-4 text-xs text-[#5c3d22] max-w-sm truncate">
                {rec.howToUnlock}
              </td>
              <td className="py-3 px-4">
                <RowActions
                  onEdit={() =>
                    setModalState({
                      kind: 'recipes',
                      record: rec as unknown as Record<string, unknown>,
                    })
                  }
                  onDelete={() => handleDeleteEntity('recipes', rec.id, rec.nameTh)}
                />
              </td>
            </tr>
          ))}
        </AdminTableWrapper>
      )}

      {/* COMMENTS MODERATION TABLE */}
      {tab === 'comments' && (
        <AdminTableWrapper
          headers={['ผู้โพสต์ & หน้าปลายทาง', 'ข้อความคอมเมนต์', 'สถานะ', 'จัดการ']}
        >
          {filteredComments.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-10 text-center text-xs text-[#8b6b49]">
                ไม่พบคอมเมนต์
              </td>
            </tr>
          ) : (
            filteredComments.map((c, idx) => (
              <tr key={c.id} className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'}>
                <td className="py-3 px-4 align-top">
                  <div className="font-bold text-[#3b2614]">{c.authorName}</div>
                  <div className="text-[11px] text-[#765638]">
                    {c.game?.titleEn ? `${c.game.titleEn} • ` : ''}
                    {c.targetType} / {c.targetKey}
                  </div>
                  <div className="text-[11px] text-[#8b6b49] mt-0.5">
                    {new Date(c.createdAt).toLocaleString('th-TH')}
                  </div>
                </td>
                <td className="py-3 px-4 align-top text-xs text-[#3b2614] max-w-md whitespace-pre-wrap">
                  {c.parentId && (
                    <span className="inline-block mb-1 mr-1.5 px-1.5 py-0.5 rounded bg-[#e3effa] text-[#214b7a] text-[10px] font-bold">
                      ตอบกลับ
                    </span>
                  )}
                  {c.content}
                </td>
                <td className="py-3 px-4 align-top text-xs space-y-1">
                  {c.isPinned && (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fef2cf] border border-[#e5be63] text-[#8f4f05] font-bold text-[11px]">
                      <Pin className="w-3 h-3" /> ปักหมุด
                    </div>
                  )}
                  <div className="text-[#765638]">ถูกใจ: {c.likesCount}</div>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleTogglePin(c)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#f5ecdc] border border-[#cfb289] hover:border-[#5c3d22] text-xs font-bold text-[#5c3d22] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {c.isPinned ? (
                        <>
                          <PinOff className="w-3.5 h-3.5" />
                          <span>เลิกปักหมุด</span>
                        </>
                      ) : (
                        <>
                          <Pin className="w-3.5 h-3.5" />
                          <span>ปักหมุด</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(c)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#fbe1e1] border border-[#e09393] hover:bg-[#f7cccc] text-xs font-bold text-[#8e1b1b] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ลบ</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </AdminTableWrapper>
      )}

      {/* API KEYS MANAGEMENT TAB */}
      {tab === 'apikeys' && (
        <AdminApiKeysPanel
          keys={apiKeys}
          onRefresh={() => refreshTabData('apikeys', selectedGameSlug)}
          onToast={showToast}
        />
      )}

      {/* CREATE / EDIT ENTITY MODAL */}
      {modalState && (selectedGame || modalState.kind === 'games') && (
        <AdminEntityModal
          kind={modalState.kind}
          gameId={selectedGame?.id ?? ''}
          initialRecord={modalState.record}
          onClose={() => setModalState(null)}
          onSave={(payload, id) =>
            handleSaveEntity(modalState.kind, payload, id)
          }
        />
      )}

      {/* CHANGE PASSWORD MODAL */}
      {passwordModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2b1a0c]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPasswordModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#fffaf0] border-[3px] border-[#4c2e16] rounded-2xl overflow-hidden text-[#3b2614]"
            style={{ boxShadow: '6px 6px 0px #4c2e16' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#efe2ca] border-b-2 border-[#5c3d22] flex items-center justify-between">
              <h2 className="text-base font-bold">เปลี่ยนรหัสผ่านแอดมิน</h2>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="p-1 rounded-lg bg-[#fffaf0] border border-[#bfa27a] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold">รหัสผ่านเดิม *</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm focus:outline-none focus:border-[#5c3d22]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold">
                  รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm focus:outline-none focus:border-[#5c3d22]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="almanac-btn-cream px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="almanac-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {changingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>บันทึกรหัสผ่านใหม่</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminTableWrapper({
  headers,
  children,
}: {
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="almanac-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#efe2ca] text-[#3b2614] border-b-2 border-[#5c3d22]">
              {headers.map((h) => (
                <th key={h} className="py-3 px-4 font-bold text-xs">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e3d2b6]">{children}</tbody>
        </table>
      </div>
    </div>
  );
}

function RowActions({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onEdit}
        className="px-2.5 py-1.5 rounded-lg bg-[#fef2cf] border border-[#dfc17a] hover:border-[#5c3d22] text-xs font-bold text-[#5c3d22] inline-flex items-center gap-1 cursor-pointer"
      >
        <Pencil className="w-3.5 h-3.5" />
        <span>แก้ไข</span>
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="px-2.5 py-1.5 rounded-lg bg-[#fbe1e1] border border-[#e09393] hover:bg-[#f7cccc] text-xs font-bold text-[#8e1b1b] inline-flex items-center gap-1 cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
        <span>ลบ</span>
      </button>
    </div>
  );
}
