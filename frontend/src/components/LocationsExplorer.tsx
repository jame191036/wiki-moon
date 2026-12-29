'use client';

import { useMemo, useState } from 'react';
import { Clock, Search, Store, XCircle } from 'lucide-react';
import type { GameLocation, LocationCategory } from '@/types/wiki';
import { LOCATION_CATEGORY_LABELS } from '@/lib/labels';

interface LocationsExplorerProps {
  locations: GameLocation[];
  initialQuery?: string;
}

export function LocationsExplorer({
  locations,
  initialQuery = '',
}: LocationsExplorerProps) {
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState<LocationCategory | 'ALL'>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locations.filter((loc) => {
      if (category !== 'ALL' && loc.category !== category) return false;
      if (!q) return true;
      return (
        loc.nameTh.toLowerCase().includes(q) ||
        loc.nameEn.toLowerCase().includes(q) ||
        (loc.ownerName ?? '').toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q) ||
        loc.services.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [locations, search, category]);

  return (
    <div className="space-y-5">
      <div className="almanac-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อร้าน เจ้าของร้าน หรือบริการ เช่น ร้านดอกไม้, ขนนกสีฟ้า, ริค..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as LocationCategory | 'ALL')}
            className="w-full px-3 py-2.5 rounded-xl border-2 border-[#bfa27a] text-sm bg-white text-[#3b2614] font-medium"
          >
            <option value="ALL">ทุกประเภทสถานที่ ({locations.length})</option>
            {(Object.keys(LOCATION_CATEGORY_LABELS) as LocationCategory[]).map((c) => (
              <option key={c} value={c}>
                {LOCATION_CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((loc) => (
          <div key={loc.id} className="almanac-card p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[#3b2614]">
                  {loc.nameTh}{' '}
                  <span className="text-sm font-medium text-[#765638]">
                    ({loc.nameEn})
                  </span>
                </h3>
                {loc.ownerName && (
                  <div className="text-xs text-[#765638] mt-0.5 flex items-center gap-1">
                    <Store className="w-3.5 h-3.5 text-[#4e8d32]" />
                    <span>ผู้ดูแล: {loc.ownerName}</span>
                  </div>
                )}
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#efe2ca] text-[#5c3d22] border border-[#cfb289] shrink-0">
                {LOCATION_CATEGORY_LABELS[loc.category]}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#e6f3d8] border border-[#9fc478] p-2.5">
                <div className="text-[#2f5414] font-bold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> เวลาเปิดทำการ
                </div>
                <div className="text-[#254210] mt-0.5 font-bold">
                  {loc.openHours}
                </div>
              </div>
              <div className="rounded-xl bg-[#fde7ee] border border-[#e39ab2] p-2.5">
                <div className="text-[#9b2c4e] font-bold flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> วันปิดทำการ
                </div>
                <div className="text-[#781f3b] mt-0.5 font-bold">
                  {loc.closedDays}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#5c3d22] leading-relaxed">
              {loc.description}
            </p>

            {loc.services.length > 0 && (
              <div className="pt-2.5 border-t-2 border-dashed border-[#e3d2b6]">
                <div className="text-xs font-bold text-[#4c2e16] mb-1.5">
                  การบริการ / สิ่งที่ทำได้:
                </div>
                <ul className="list-disc list-inside space-y-1 text-xs text-[#5c3d22]">
                  {loc.services.map((srv, idx) => (
                    <li key={idx}>{srv}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
