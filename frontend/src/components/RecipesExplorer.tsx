'use client';

import { useMemo, useState } from 'react';
import { Info, Search } from 'lucide-react';
import type { Recipe } from '@/types/wiki';

interface RecipesExplorerProps {
  recipes: Recipe[];
  initialQuery?: string;
}

export function RecipesExplorer({
  recipes,
  initialQuery = '',
}: RecipesExplorerProps) {
  const [search, setSearch] = useState(initialQuery);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return recipes;
    return recipes.filter(
      (r) =>
        r.nameTh.toLowerCase().includes(q) ||
        r.nameEn.toLowerCase().includes(q) ||
        r.howToUnlock.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q)),
    );
  }, [recipes, search]);

  return (
    <div className="space-y-5">
      <div className="almanac-card p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อเมนู วัตถุดิบ หรือ NPC ที่แจกสูตร เช่น สตูว์, Tomato, เอลลี่..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
          />
        </div>
      </div>

      <div className="almanac-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#efe2ca] text-[#3b2614] border-b-2 border-[#5c3d22]">
                <th className="py-3.5 px-4 font-bold">ชื่อเมนู (ไทย / อังกฤษ)</th>
                <th className="py-3.5 px-4 font-bold">ส่วนผสม & วัตถุดิบ</th>
                <th className="py-3.5 px-4 font-bold">วัสดุอุปกรณ์</th>
                <th className="py-3.5 px-4 font-bold">วิธีปลดล็อกสูตร (จาก NPC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3d2b6]">
              {filtered.map((recipe, idx) => (
                <tr
                  key={recipe.id}
                  className={`${
                    idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'
                  } hover:bg-[#fef4d8] transition-colors`}
                >
                  <td className="py-3.5 px-4 align-top">
                    <div className="font-bold text-[#3b2614]">{recipe.nameTh}</div>
                    <div className="text-xs text-[#765638]">{recipe.nameEn}</div>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
