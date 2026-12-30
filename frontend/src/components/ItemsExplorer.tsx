'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, RotateCcw, Search } from 'lucide-react';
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
}: ItemsExplorerProps) {
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState<ItemCategory | 'ALL'>('ALL');
  const [season, setSeason] = useState<Season | 'ALL_FILTER'>('ALL_FILTER');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const availableCategories = useMemo(() => {
    const set = new Set<ItemCategory>(items.map((i) => i.category));
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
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
  }, [items, search, category, season]);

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
          {(search || category !== 'ALL' || season !== 'ALL_FILTER') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('ALL');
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
  onToggle,
}: {
  item: Item;
  index: number;
  gameSlug: string;
  isOpen: boolean;
  seasonInfo: { th: string; en: string; badge: string };
  prefs: NonNullable<Item['npcPreferences']>;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={`${
          index % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'
        } hover:bg-[#fef4d8] transition-colors cursor-pointer`}
      >
        <td className="py-3.5 px-4">
          <div className="flex items-center gap-2.5">
            {item.imageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.imageUrl}
                alt={item.nameTh}
                className="w-9 h-9 rounded-lg object-cover border border-[#bfa27a] bg-white shrink-0"
              />
            )}
            <div>
              <div className="font-bold text-[#3b2614]">{item.nameTh}</div>
              <div className="text-xs text-[#765638]">{item.nameEn}</div>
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
