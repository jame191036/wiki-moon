'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  KeyRound,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import type { Item, ItemCategory, Season } from '@/types/wiki';
import {
  ITEM_CATEGORY_LABELS,
  PREFERENCE_LABELS,
  SEASON_LABELS,
} from '@/lib/labels';
import {
  ItemCategoryIcon,
  PreferenceIcon,
  SeasonIcon,
} from '@/components/WikiIcons';

interface ItemsExplorerProps {
  gameSlug: string;
  items: Item[];
  initialQuery?: string;
  initialCategory?: ItemCategory | 'ALL';
}

const SEASON_TABS: { key: Season | 'ALL_FILTER'; label: string }[] = [
  { key: 'ALL_FILTER', label: 'ทั้งหมด' },
  { key: 'SPRING', label: 'ใบไม้ผลิ' },
  { key: 'SUMMER', label: 'ฤดูร้อน' },
  { key: 'FALL', label: 'ใบไม้ร่วง' },
  { key: 'WINTER', label: 'ฤดูหนาว' },
  { key: 'ALL', label: 'ทุกฤดู' },
];

export function ItemsExplorer({
  gameSlug,
  items,
  initialQuery = '',
  initialCategory = 'ALL',
}: ItemsExplorerProps) {
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState<ItemCategory | 'ALL'>(initialCategory);
  const [onlyKeyTray, setOnlyKeyTray] = useState(false);
  const [season, setSeason] = useState<Season | 'ALL_FILTER'>('ALL_FILTER');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [collectedKeys, setCollectedKeys] = useState<Record<string, boolean>>({});

  const keyStorage = `wiki-moon:key-items:${gameSlug}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(keyStorage);
      if (saved) setCollectedKeys(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore storage errors
    }
  }, [keyStorage]);

  function toggleCollectedKey(slug: string) {
    setCollectedKeys((prev) => {
      const next = { ...prev, [slug]: !prev[slug] };
      try {
        localStorage.setItem(keyStorage, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  const keyTrayItems = useMemo(
    () => items.filter((i) => Boolean(i.metadata?.keyItemTray)),
    [items],
  );
  const houseTrophyItems = useMemo(
    () => items.filter((i) => Boolean(i.metadata?.houseTrophy)),
    [items],
  );
  const collectedTrayCount = useMemo(
    () => keyTrayItems.filter((i) => collectedKeys[i.slug]).length,
    [keyTrayItems, collectedKeys],
  );

  const availableCategories = useMemo(() => {
    const set = new Set<ItemCategory>(items.map((i) => i.category));
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (onlyKeyTray && !item.metadata?.keyItemTray && !item.metadata?.houseTrophy) {
        return false;
      }
      if (category !== 'ALL' && item.category !== category) return false;
      if (season !== 'ALL_FILTER' && item.season !== season) return false;
      if (!q) return true;
      return (
        item.nameTh.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.obtainMethod.toLowerCase().includes(q)
      );
    });
  }, [items, search, category, onlyKeyTray, season]);

  const showKeyChecklist =
    keyTrayItems.length > 0 && (category === 'SPECIAL' || onlyKeyTray);
  const keyPct =
    keyTrayItems.length > 0
      ? Math.round((collectedTrayCount / keyTrayItems.length) * 100)
      : 0;

  return (
    <div className="space-y-5">
      {/* Season Ribbon Tabs & Search */}
      <div className="almanac-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {SEASON_TABS.map((tab) => {
            const active = season === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSeason(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614] shadow-[2px_2px_0px_#5c3d22]'
                    : 'bg-[#f5ecdc] border-[#cfb289] text-[#6b4c30] hover:border-[#5c3d22]'
                }`}
              >
                {tab.key !== 'ALL_FILTER' && (
                  <SeasonIcon season={tab.key} className="w-3.5 h-3.5" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
          {keyTrayItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const next = !onlyKeyTray;
                setOnlyKeyTray(next);
                setCategory(next ? 'SPECIAL' : 'ALL');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                onlyKeyTray || category === 'SPECIAL'
                  ? 'bg-[#4e8d32] border-[#2f5414] text-white shadow-[2px_2px_0px_#2f5414]'
                  : 'bg-[#fef2cf] border-[#dfc17a] text-[#854d0e] hover:border-[#5c3d22]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>
                ช่องขวา Key Items & ของสะสม ({keyTrayItems.length + houseTrophyItems.length})
              </span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อไอเทมทั้งไทยและอังกฤษ เช่น หัวไชเท้า, Turnip, Power Berry..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ItemCategory | 'ALL')}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-[#bfa27a] text-sm bg-white text-[#3b2614] font-medium focus:outline-none focus:border-[#5c3d22]"
            >
              <option value="ALL">ทุกหมวดหมู่ ({items.length})</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {ITEM_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-[#765638] flex flex-wrap items-center justify-between gap-2">
          <span>
            แสดงผล <strong className="text-[#3b2614]">{filtered.length}</strong> จาก {items.length}{' '}
            รายการ (คลิกแถวเพื่อดูรายละเอียดและรายชื่อ NPC ที่ชอบของชิ้นนี้)
          </span>
          {(search || category !== 'ALL' || onlyKeyTray || season !== 'ALL_FILTER') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('ALL');
                setOnlyKeyTray(false);
                setSeason('ALL_FILTER');
              }}
              className="inline-flex items-center gap-1 text-[#4e8d32] hover:underline font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ล้างตัวกรอง</span>
            </button>
          )}
        </div>
      </div>

      {/* Right-Tray Key Items Checklist Summary */}
      {showKeyChecklist && (
        <div className="almanac-card p-4 sm:p-5 bg-[#fef4d8]/75 border-[#b8872b] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#f5c451] border-2 border-[#5c3d22] text-[#3b2614] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#3b2614]">
                  สมุดติ๊กไอเทมช่องขวาในกระเป๋า (Right-Tray Key Items — 2×8 ช่อง)
                </div>
                <div className="text-xs text-[#6d4013]">
                  รวมไอเทมช่องขวาทั้งหมด {keyTrayItems.length} รายการ (เควสต์/บัตรสะสมแต้ม/ของขวัญวันเกิด 5 สาว) + ของโชว์พิเศษในบ้านอีก {houseTrophyItems.length} ชิ้น — กดติ๊กวงกลมหน้าชื่อเพื่อเก็บ Checklist ส่วนตัวได้เลย
                </div>
              </div>
            </div>
            <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-[#fffaf0] border-2 border-[#5c3d22] text-[#3b2614]">
              เก็บช่องขวาแล้ว {collectedTrayCount} / {keyTrayItems.length} ({keyPct}%)
            </div>
          </div>
          <div className="h-2.5 rounded-full bg-[#fffaf0] border border-[#b8872b] overflow-hidden">
            <div
              className="h-full bg-[#4e8d32] transition-all duration-300"
              style={{ width: `${keyPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Almanac Table */}
      <div className="almanac-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#efe2ca] text-[#3b2614] border-b-2 border-[#5c3d22]">
                <th className="py-3.5 px-4 font-bold">ชื่อไอเทม (ไทย / อังกฤษ)</th>
                <th className="py-3.5 px-3 font-bold">หมวดหมู่</th>
                <th className="py-3.5 px-3 font-bold">ฤดูกาล</th>
                <th className="py-3.5 px-3 font-bold text-right">ซื้อ / ขาย</th>
                <th className="py-3.5 px-3 font-bold text-center">ระยะเติบโต</th>
                <th className="py-3.5 px-4 font-bold">วิธีได้รับ</th>
                <th className="py-3.5 px-3 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3d2b6]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#8b6b49]">
                    ไม่พบไอเทมที่ตรงกับคำค้นหา
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => {
                  const isOpen = expandedId === item.id;
                  const seasonInfo = SEASON_LABELS[item.season];
                  const prefs = item.npcPreferences ?? [];

                  return (
                    <ItemRow
                      key={item.id}
                      item={item}
                      index={idx}
                      gameSlug={gameSlug}
                      isOpen={isOpen}
                      seasonInfo={seasonInfo}
                      prefs={prefs}
                      isKeyCollected={Boolean(collectedKeys[item.slug])}
                      onToggleKeyCollected={() => toggleCollectedKey(item.slug)}
                      onToggle={() =>
                        setExpandedId((prev) => (prev === item.id ? null : item.id))
                      }
                    />
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ItemRow({
  item,
  index,
  gameSlug,
  isOpen,
  seasonInfo,
  prefs,
  isKeyCollected,
  onToggleKeyCollected,
  onToggle,
}: {
  item: Item;
  index: number;
  gameSlug: string;
  isOpen: boolean;
  seasonInfo: { th: string; en: string; badge: string };
  prefs: NonNullable<Item['npcPreferences']>;
  isKeyCollected: boolean;
  onToggleKeyCollected: () => void;
  onToggle: () => void;
}) {
  const isKeyTray = Boolean(item.metadata?.keyItemTray);
  const isHouseTrophy = Boolean(item.metadata?.houseTrophy);
  const isMissable = Boolean(item.metadata?.missable);

  return (
    <>
      <tr
        onClick={onToggle}
        className={`${
          isKeyCollected && (isKeyTray || isHouseTrophy)
            ? 'bg-[#e6f3d8]/50'
            : index % 2 === 0
              ? 'bg-[#fffaf0]'
              : 'bg-[#faf3e4]/75'
        } hover:bg-[#fef4d8] transition-colors cursor-pointer`}
      >
        <td className="py-3.5 px-4">
          <div className="flex items-start gap-2.5">
            {(isKeyTray || isHouseTrophy) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleKeyCollected();
                }}
                aria-label={`ติ๊กเก็บ ${item.nameTh}`}
                className="mt-0.5 shrink-0 cursor-pointer hover:scale-110 transition-transform"
              >
                {isKeyCollected ? (
                  <CheckCircle2 className="w-5 h-5 fill-[#4e8d32] text-white" />
                ) : (
                  <Circle className="w-5 h-5 text-[#bfa27a]" />
                )}
              </button>
            )}
            {item.imageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.imageUrl}
                alt={item.nameTh}
                className="w-9 h-9 rounded-lg object-cover border border-[#bfa27a] bg-white shrink-0"
              />
            )}
            <div>
              <div
                className={`font-bold ${
                  isKeyCollected && (isKeyTray || isHouseTrophy)
                    ? 'text-[#2f5414] line-through'
                    : 'text-[#3b2614]'
                }`}
              >
                {item.nameTh}
              </div>
              <div className="text-xs text-[#765638]">{item.nameEn}</div>
              {(isKeyTray || isHouseTrophy || isMissable) && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {isKeyTray && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fef2cf] text-[#854d0e] border border-[#e5be63]">
                      <KeyRound className="w-2.5 h-2.5" /> ช่องขวา Key Items
                    </span>
                  )}
                  {isHouseTrophy && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e3effa] text-[#214b7a] border border-[#9dbfe3]">
                      <Sparkles className="w-2.5 h-2.5" /> ของโชว์ในบ้าน
                    </span>
                  )}
                  {isMissable && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fbe1e1] text-[#8e1b1b] border border-[#e09393]">
                      <AlertCircle className="w-2.5 h-2.5" /> พลาดได้ถ้าแต่งก่อน
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </td>
        <td className="py-3.5 px-3">
          <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-[#efe2ca] border border-[#cfb289] text-[#5c3d22] font-semibold">
            <ItemCategoryIcon category={item.category} className="w-3.5 h-3.5" />
            {ITEM_CATEGORY_LABELS[item.category]}
          </span>
        </td>
        <td className="py-3.5 px-3">
          <span
            className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border font-semibold ${seasonInfo.badge}`}
          >
            <SeasonIcon season={item.season} className="w-3 h-3" />
            {seasonInfo.th}
          </span>
        </td>
        <td className="py-3.5 px-3 text-right whitespace-nowrap font-mono text-xs">
          <div className="text-[#765638]">
            ซื้อ: {item.buyPrice !== null ? `${item.buyPrice.toLocaleString()}G` : '-'}
          </div>
          <div className="font-bold text-[#8f4f05]">
            ขาย: {item.sellPrice !== null ? `${item.sellPrice.toLocaleString()}G` : '-'}
          </div>
        </td>
        <td className="py-3.5 px-3 text-center whitespace-nowrap text-xs text-[#5c3d22]">
          {item.growthDays ? (
            <div>
              <div className="font-semibold">{item.growthDays} วัน</div>
              {item.regrowDays && (
                <div className="text-[11px] text-[#4e8d32] font-semibold">
                  เก็บซ้ำทุก {item.regrowDays} วัน
                </div>
              )}
            </div>
          ) : item.regrowDays ? (
            <span className="text-[#4e8d32] font-semibold">
              ทุก {item.regrowDays} วัน
            </span>
          ) : (
            '-'
          )}
        </td>
        <td className="py-3.5 px-4 text-xs text-[#5c3d22] max-w-xs">
          {item.obtainMethod}
        </td>
        <td className="py-3.5 px-3 text-[#7b4f2b]">
          {isOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </td>
      </tr>

      {isOpen && (
        <tr className="bg-[#f3e8d3]">
          <td colSpan={7} className="px-5 py-4 border-t border-dashed border-[#c7a97e]">
            <div className="space-y-3">
              <p className="text-sm text-[#4a311b] leading-relaxed">
                <strong className="text-[#3b2614]">รายละเอียด:</strong> {item.description}
              </p>

              {prefs.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-[#5c3d22] mb-2">
                    ความชอบของชาวเมือง (NPC Preferences):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {prefs.map((pref) => {
                      const info = PREFERENCE_LABELS[pref.level];
                      if (!pref.npc) return null;
                      return (
                        <Link
                          key={pref.id}
                          href={`/games/${gameSlug}/npcs/${pref.npc.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border font-semibold hover:opacity-85 ${info.badge}`}
                        >
                          <PreferenceIcon level={pref.level} className="w-3.5 h-3.5" />
                          <span>
                            {pref.npc.nameTh} ({pref.npc.nameEn}) — {info.label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
