'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Info,
  Lightbulb,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { Recipe } from '@/types/wiki';

interface RecipesExplorerProps {
  gameSlug: string;
  recipes: Recipe[];
  initialQuery?: string;
}

type StatusFilter = 'ALL' | 'UNCOLLECTED' | 'COLLECTED';

export function RecipesExplorer({
  gameSlug,
  recipes,
  initialQuery = '',
}: RecipesExplorerProps) {
  const storageKey = `wiki-moon:recipes:${gameSlug}`;
  const [search, setSearch] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [collected, setCollected] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setCollected(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore storage access errors
    }
  }, [storageKey]);

  function toggleCollected(slug: string) {
    setCollected((prev) => {
      const next = { ...prev, [slug]: !prev[slug] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage access errors
      }
      return next;
    });
  }

  const collectedCount = useMemo(
    () => recipes.filter((r) => collected[r.slug]).length,
    [recipes, collected],
  );

  const progressPct =
    recipes.length > 0 ? Math.round((collectedCount / recipes.length) * 100) : 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      const isDone = Boolean(collected[r.slug]);
      if (statusFilter === 'COLLECTED' && !isDone) return false;
      if (statusFilter === 'UNCOLLECTED' && isDone) return false;
      if (!q) return true;
      return (
        r.nameTh.toLowerCase().includes(q) ||
        r.nameEn.toLowerCase().includes(q) ||
        r.howToUnlock.toLowerCase().includes(q) ||
        (r.notes ?? '').toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [recipes, search, statusFilter, collected]);

  return (
    <div className="space-y-5">
      {/* Golden Rule Tip + Checklist Progress */}
      <div className="almanac-card p-4 sm:p-5 space-y-4">
        <div className="rounded-xl bg-[#fef4d8] border border-[#dfc17a] px-4 py-3 flex items-start gap-2.5 text-xs text-[#5c3d22] leading-relaxed">
          <Lightbulb className="w-4 h-4 text-[#8f4f05] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[#3b2614]">กฎการปลดล็อกสูตรอาหารใน Harvest Moon 64:</strong>{' '}
            ต้องมอบไอเทมที่กำหนดให้ NPC เป็น <strong>ของขวัญชิ้นแรกของวัน (First Gift of the Day)</strong>{' '}
            และต้องสร้างห้องครัว (Kitchen) แล้วเท่านั้นจึงจะมีตำราอาหารบันทึกสูตร (บางสูตรต้องมีความสนิทระดับหนึ่งก่อน และระวังสูตร{' '}
            <strong>Walnut Cake</strong> ของคุณยายเอลเลนที่พลาดได้หากไม่ดูแลคุณยายในปีที่ 2!)
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#3b2614]">
              ความคืบหน้าตำราอาหาร: {collectedCount} / {recipes.length} สูตร ({progressPct}%)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: 'ALL', label: `ทั้งหมด (${recipes.length})` },
                  {
                    key: 'UNCOLLECTED',
                    label: `ยังไม่เก็บ (${recipes.length - collectedCount})`,
                  },
                  { key: 'COLLECTED', label: `เก็บแล้ว (${collectedCount})` },
                ] as { key: StatusFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === tab.key
                      ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614]'
                      : 'bg-[#f5ecdc] border-[#cfb289] text-[#6b4c30] hover:border-[#5c3d22]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="h-2.5 rounded-full bg-[#efe2ca] border border-[#cfb289] overflow-hidden">
            <div
              className="h-full bg-[#4e8d32] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อเมนู วัตถุดิบ หรือ NPC ที่แจกสูตร เช่น สตูว์, Tomato, เอลลี่, แอน..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>
          {(search || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border-2 border-[#cfb289] bg-[#f5ecdc] text-xs font-bold text-[#5c3d22] hover:border-[#5c3d22] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ล้างตัวกรอง</span>
            </button>
          )}
        </div>
      </div>

      <div className="almanac-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#efe2ca] text-[#3b2614] border-b-2 border-[#5c3d22]">
                <th className="py-3.5 px-3 font-bold text-center w-14">เก็บ</th>
                <th className="py-3.5 px-4 font-bold">ชื่อเมนู (ไทย / อังกฤษ)</th>
                <th className="py-3.5 px-4 font-bold">ส่วนผสม & วัตถุดิบ</th>
                <th className="py-3.5 px-4 font-bold">วัสดุอุปกรณ์</th>
                <th className="py-3.5 px-4 font-bold">วิธีปลดล็อกสูตร (จาก NPC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3d2b6]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#8b6b49]">
                    ไม่พบสูตรอาหารที่ตรงกับตัวกรอง
                  </td>
                </tr>
              ) : (
                filtered.map((recipe, idx) => {
                  const isDone = Boolean(collected[recipe.slug]);
                  const recipeNum = recipes.findIndex((r) => r.id === recipe.id) + 1;
                  const cleanNameTh = recipe.nameTh.replace(/^#\d+\s+/, '');

                  return (
                    <tr
                      key={recipe.id}
                      className={`${
                        isDone
                          ? 'bg-[#e6f3d8]/45'
                          : idx % 2 === 0
                            ? 'bg-[#fffaf0]'
                            : 'bg-[#faf3e4]/75'
                      } hover:bg-[#fef4d8] transition-colors`}
                    >
                      <td className="py-3.5 px-3 align-top text-center">
                        <button
                          type="button"
                          onClick={() => toggleCollected(recipe.slug)}
                          aria-label={`ทำเครื่องหมายเก็บสูตร ${cleanNameTh}`}
                          className={`inline-flex items-center justify-center p-1 rounded-lg transition-colors cursor-pointer ${
                            isDone
                              ? 'text-[#3f7a25]'
                              : 'text-[#bfa27a] hover:text-[#5c3d22]'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="flex items-start gap-2">
                          <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#efe2ca] border border-[#cfb289] text-[#5c3d22] shrink-0 mt-0.5">
                            #{String(recipeNum).padStart(2, '0')}
                          </span>
                          <div>
                            <div
                              className={`font-bold ${
                                isDone
                                  ? 'text-[#3f7a25] line-through'
                                  : 'text-[#3b2614]'
                              }`}
                            >
                              {cleanNameTh}
                            </div>
                            <div className="text-xs text-[#765638]">
                              {recipe.nameEn}
                            </div>
                          </div>
                        </div>
                        {recipe.notes && (
                          <div className="inline-flex items-start gap-1 text-[11px] text-[#854d0e] bg-[#fef2cf] border border-[#e5be63] rounded-lg px-2 py-1 mt-1.5">
                            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{recipe.notes}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="flex flex-wrap gap-1.5">
                          {recipe.ingredients.map((ing, i) => (
                            <span
                              key={i}
                              className="text-xs px-2.5 py-0.5 rounded-full bg-[#fde8d7] text-[#85340d] border border-[#e3a87b] font-semibold"
                            >
                              {ing}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top text-xs text-[#5c3d22]">
                        {recipe.utensils.join(', ') || '-'}
                      </td>
                      <td className="py-3.5 px-4 align-top text-xs text-[#4a311b] leading-relaxed">
                        {recipe.howToUnlock}
                      </td>
                    </tr>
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
