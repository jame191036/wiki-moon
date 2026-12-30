'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Cake, Heart, MapPin, Search } from 'lucide-react';
import type { Npc, NpcRole, Season } from '@/types/wiki';
import {
  formatThaiSeason,
  NPC_ROLE_LABELS,
  PREFERENCE_LABELS,
  SEASON_LABELS,
} from '@/lib/labels';
import { NpcEmblemIcon } from '@/components/WikiIcons';

interface NpcsExplorerProps {
  gameSlug: string;
  npcs: Npc[];
}

export function NpcsExplorer({ gameSlug, npcs }: NpcsExplorerProps) {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<NpcRole | 'ALL'>('ALL');
  const [season, setSeason] = useState<Season | 'ALL'>('ALL');

  const roleCounts = useMemo(() => {
    const map = new Map<NpcRole, number>();
    for (const npc of npcs) {
      map.set(npc.role, (map.get(npc.role) ?? 0) + 1);
    }
    return map;
  }, [npcs]);

  const availableRoles = useMemo(
    () =>
      (Object.keys(NPC_ROLE_LABELS) as NpcRole[]).filter(
        (r) => (roleCounts.get(r) ?? 0) > 0,
      ),
    [roleCounts],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return npcs.filter((npc) => {
      if (role !== 'ALL' && npc.role !== role) return false;
      if (season !== 'ALL' && npc.birthdaySeason !== season) return false;
      if (!q) return true;
      return (
        npc.nameTh.toLowerCase().includes(q) ||
        npc.nameEn.toLowerCase().includes(q) ||
        npc.location.toLowerCase().includes(q) ||
        npc.description.toLowerCase().includes(q) ||
        (npc.family ?? '').toLowerCase().includes(q)
      );
    });
  }, [npcs, search, role, season]);

  return (
    <div className="space-y-5">
      <div className="almanac-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRole('ALL')}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
              role === 'ALL'
                ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614] shadow-[2px_2px_0px_#5c3d22]'
                : 'bg-[#f5ecdc] border-[#cfb289] text-[#6b4c30] hover:border-[#5c3d22]'
            }`}
          >
            ทั้งหมด ({npcs.length})
          </button>
          {availableRoles.map((r) => {
            const active = role === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614] shadow-[2px_2px_0px_#5c3d22]'
                    : 'bg-[#f5ecdc] border-[#cfb289] text-[#6b4c30] hover:border-[#5c3d22]'
                }`}
              >
                {NPC_ROLE_LABELS[r].label} ({roleCounts.get(r) ?? 0})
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
              placeholder="ค้นหาชื่อ NPC ไทย/อังกฤษ เช่น มาเรีย, Cliff, เกรย์, ริค, เทพธิดา..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as Season | 'ALL')}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-[#bfa27a] text-sm bg-white text-[#3b2614] font-medium"
            >
              <option value="ALL">วันเกิดทุกฤดู</option>
              {(['SPRING', 'SUMMER', 'FALL', 'WINTER'] as Season[]).map((s) => (
                <option key={s} value={s}>
                  เกิด{formatThaiSeason(s)} ({SEASON_LABELS[s].en})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="text-xs text-[#765638]">
          แสดง <strong className="text-[#3b2614]">{filtered.length}</strong> จาก {npcs.length} ตัวละคร —
          กดเข้าไปที่การ์ดเพื่อดูตารางเวลา อีเวนต์หัวใจ และของขวัญทั้งหมด
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((npc) => {
          const roleInfo = NPC_ROLE_LABELS[npc.role];
          const lovedItems = (npc.preferences ?? []).filter(
            (p) => p.level === 'LOVE',
          );

          return (
            <Link
              key={npc.id}
              href={`/games/${gameSlug}/npcs/${npc.slug}`}
              className="group almanac-card p-5 hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#fde7ee] via-[#fef4d8] to-[#e6f3d8] border-2 border-[#5c3d22] flex items-center justify-center text-[#7b4f2b] shrink-0 overflow-hidden">
                  {npc.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={npc.imageUrl}
                      alt={npc.nameTh}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <NpcEmblemIcon slug={npc.slug} role={npc.role} className="w-6 h-6" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-[#3b2614] group-hover:text-[#4e8d32] transition-colors">
                        {npc.nameTh}{' '}
                        <span className="text-sm font-medium text-[#765638]">
                          ({npc.nameEn})
                        </span>
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${roleInfo.badge}`}
                        >
                          {roleInfo.label}
                        </span>
                        {npc.birthdaySeason && npc.birthdayDay && (
                          <span className="inline-flex items-center gap-1 text-xs text-[#5c3d22] bg-[#efe2ca] border border-[#cfb289] px-2.5 py-0.5 rounded-full font-semibold">
                            <Cake className="w-3 h-3 text-[#8f4f05]" />
                            {npc.birthdayDay} {SEASON_LABELS[npc.birthdaySeason].th}
                          </span>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#8b6b49] group-hover:text-[#4e8d32] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </div>

                  <p className="text-xs text-[#5c3d22] line-clamp-2 leading-relaxed">
                    {npc.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-[#765638]">
                    <MapPin className="w-3.5 h-3.5 text-[#4e8d32] shrink-0" />
                    <span className="truncate">{npc.location}</span>
                  </div>
                </div>
              </div>

              {lovedItems.length > 0 && (
                <div className="pt-3 border-t-2 border-dashed border-[#e3d2b6]">
                  <div className="text-[11px] font-bold text-[#9b2c4e] flex items-center gap-1 mb-1.5">
                    <Heart className="w-3 h-3 fill-[#c94a6a] text-[#9b2c4e]" />
                    <span>ของโปรด ({PREFERENCE_LABELS.LOVE.label}):</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {lovedItems.slice(0, 4).map((pref) => (
                      <span
                        key={pref.id}
                        className="text-xs px-2.5 py-0.5 rounded-lg bg-[#fef2cf] text-[#6d4013] border border-[#dfc17a] font-medium"
                      >
                        {pref.item?.nameTh} ({pref.item?.nameEn})
                      </span>
                    ))}
                    {lovedItems.length > 4 && (
                      <span className="text-xs text-[#8b6b49] px-1">
                        +{lovedItems.length - 4}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
