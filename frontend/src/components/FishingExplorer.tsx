'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  CloudSun,
  Compass,
  Crown,
  Fish,
  Gamepad2,
  Gift,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Waves,
  Wrench,
} from 'lucide-react';
import type { Item, Quest, Season } from '@/types/wiki';
import { SEASON_LABELS } from '@/lib/labels';
import { SeasonIcon } from '@/components/WikiIcons';

interface FishMeta {
  isKingFish?: boolean;
  kingNumber?: number;
  isTrash?: boolean;
  spots?: string[];
  timeWindow?: string;
  weather?: string;
  rod?: string;
  requirement?: string;
  uses?: string[];
}

type KindFilter = 'ALL' | 'REGULAR' | 'KING' | 'TRASH';

interface FishingExplorerProps {
  gameSlug: string;
  gameTitle: string;
  fishItems: Item[];
  fishingQuests: Quest[];
}

export function FishingExplorer({
  gameSlug,
  gameTitle,
  fishItems,
  fishingQuests,
}: FishingExplorerProps) {
  const storageKey = `wiki-moon:fishing:${gameSlug}`;
  const [caught, setCaught] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<KindFilter>('ALL');
  const [seasonFilter, setSeasonFilter] = useState<Season | 'ALL_FILTER'>('ALL_FILTER');
  const [spotFilter, setSpotFilter] = useState<string>('ALL');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setCaught(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  function toggleCaught(slug: string) {
    setCaught((prev) => {
      const next = { ...prev, [slug]: !prev[slug] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  const parsedFish = useMemo(() => {
    return fishItems.map((item) => {
      const meta = (item.metadata ?? {}) as FishMeta;
      return {
        item,
        meta,
        isKing: Boolean(meta.isKingFish),
        isTrash: Boolean(meta.isTrash),
        spots: Array.isArray(meta.spots) ? meta.spots : [],
        uses: Array.isArray(meta.uses) ? meta.uses : [],
      };
    });
  }, [fishItems]);

  const hasKingFish = useMemo(
    () => parsedFish.some((f) => f.isKing),
    [parsedFish],
  );
  const hasTrash = useMemo(
    () => parsedFish.some((f) => f.isTrash),
    [parsedFish],
  );

  const allSpots = useMemo(() => {
    const set = new Set<string>();
    for (const f of parsedFish) {
      for (const s of f.spots) set.add(s);
    }
    return Array.from(set);
  }, [parsedFish]);

  // Checklist counts (exclude trash from main fish collection goal)
  const collectibleFish = useMemo(
    () => parsedFish.filter((f) => !f.isTrash),
    [parsedFish],
  );
  const caughtCount = useMemo(
    () => collectibleFish.filter((f) => caught[f.item.slug]).length,
    [collectibleFish, caught],
  );
  const progressPct =
    collectibleFish.length > 0
      ? Math.round((caughtCount / collectibleFish.length) * 100)
      : 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return parsedFish.filter((f) => {
      if (kindFilter === 'KING' && !f.isKing) return false;
      if (kindFilter === 'TRASH' && !f.isTrash) return false;
      if (kindFilter === 'REGULAR' && (f.isKing || f.isTrash)) return false;
      if (seasonFilter !== 'ALL_FILTER' && f.item.season !== seasonFilter && f.item.season !== 'ALL') {
        return false;
      }
      if (spotFilter !== 'ALL' && !f.spots.includes(spotFilter)) return false;
      if (!q) return true;
      return (
        f.item.nameTh.toLowerCase().includes(q) ||
        f.item.nameEn.toLowerCase().includes(q) ||
        f.item.description.toLowerCase().includes(q) ||
        f.item.obtainMethod.toLowerCase().includes(q) ||
        (f.meta.requirement ?? '').toLowerCase().includes(q) ||
        f.spots.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [parsedFish, kindFilter, seasonFilter, spotFilter, search]);

  const isHm64 = gameSlug === 'harvest-moon-64';
  const isBtn = gameSlug === 'harvest-moon-back-to-nature';

  return (
    <div className="space-y-6">
      {/* Game-Specific Fishing Essentials */}
      {isHm64 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="almanac-card p-5 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614]">
                <Wrench className="w-4 h-4 text-[#4e8d32]" />
                <span>วิธีรับเบ็ดตกปลาฟรี (เบ็ดระดับเดียว)</span>
              </div>
              <p className="text-xs text-[#5c3d22] leading-relaxed">
                เดินขึ้นภูเขาไปคุยกับ <strong>เกร็ก (ชาวประมง)</strong> ที่เต็นท์ริมบึง
                เขาจะมอบ <strong>Fishing Rod</strong> ให้ฟรีทันที!{' '}
                <strong className="text-[#9b2c4e]">
                  ระวัง: เกร็กไม่อยู่ในฤดูหนาว (Winter)
                </strong>{' '}
                ต้องรีบรับในใบไม้ผลิ–ใบไม้ร่วง และเบ็ดในภาคนี้มี{' '}
                <strong>คันเดียว ไม่มีการอัปเกรดเป็นเงิน/ทอง</strong>
              </p>
            </div>
            <div className="almanac-card p-5 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614]">
                <Waves className="w-4 h-4 text-[#1d5478]" />
                <span>จุดตกปลา & ฤดูหนาว</span>
              </div>
              <p className="text-xs text-[#5c3d22] leading-relaxed">
                ตกได้ที่ <strong>ท่าเรือชายหาด</strong>, <strong>แม่น้ำบนภูเขา</strong>, และ{' '}
                <strong>บึงข้างเต็นท์</strong> — ฤดูหนาวบึงบนภูเขาจะแข็งเป็นน้ำแข็ง
                ให้มาตกที่ <strong>ท่าเรือชายหาด</strong> (และสุ่มตกได้ Power Berry #3 ที่นี่ที่เดียว!)
              </p>
            </div>
            <div className="almanac-card p-5 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614]">
                <Sparkles className="w-4 h-4 text-[#8f4f05]" />
                <span>เวลาเรียกกัปปะ (Kappa)</span>
              </div>
              <p className="text-xs text-[#5c3d22] leading-relaxed">
                ยืนริมบึงข้างเต็นท์ชาวประมงใน <strong>วันแดดออก เวลา 09:00–17:00 น.</strong>{' '}
                โยน <strong>ปลาเล็ก/กลาง</strong> รับ <strong>Blue Power Berry</strong> และโยน{' '}
                <strong>ปลาใหญ่</strong> รับ <strong>Power Berry #10</strong>!
              </p>
            </div>
          </div>

          {/* HM64 Rod Controls & Emulator Tip */}
          <div className="almanac-card p-5 bg-[#fef9ec] border-[#cfb289]">
            <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614] mb-3">
              <Gamepad2 className="w-4 h-4 text-[#4e8d32]" />
              <span>วิธีบังคับเบ็ดตกปลา (N64 Controls & ทริค Emulator)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#5c3d22] leading-relaxed">
              <div className="rounded-xl bg-[#fffaf0] border border-[#e3cfa8] p-3">
                <div className="font-bold text-[#3b2614] mb-1">1. กดปุ่ม B ค้าง เพื่อเหวี่ยงสาย</div>
                <p>
                  ยืนชิดขอบน้ำหันหน้าเข้าหาน้ำแล้ว <strong>กดปุ่ม B ค้างไว้</strong>{' '}
                  (ถ้ายืนผิดตำแหน่ง ตัวละครจะเหวี่ยงแล้วเก็บสายกลับทันที)
                </p>
              </div>
              <div className="rounded-xl bg-[#fffaf0] border border-[#e3cfa8] p-3">
                <div className="font-bold text-[#3b2614] mb-1">2. ปล่อยปุ่ม B ทันทีเมื่อน้ำกระเพื่อม</div>
                <p>
                  จังหวะปลากินเบ็ดใน HM64 <strong>สั้นมาก</strong> — ทันทีที่เห็นทุ่นจมหรือน้ำกระเพื่อม
                  ให้รีบ <strong>ปล่อยปุ่ม B</strong> เพื่อดึงปลาขึ้นฝั่ง
                </p>
              </div>
              <div className="rounded-xl bg-[#fffaf0] border border-[#e3cfa8] p-3">
                <div className="font-bold text-[#3b2614] mb-1">3. ทริคแก้ดีเลย์บน Emulator / จอสมัยใหม่</div>
                <p>
                  หากภาพดีเลย์กะจังหวะไม่ทัน ให้ใช้วิธีนับจังหวะ: <strong>กด B ค้าง 2–3 วินาทีแล้วปล่อย</strong>{' '}
                  ทำซ้ำเรื่อยๆ จะช่วยให้ติดปลาได้ง่ายกว่าการรอเห็นภาพทุ่นจม
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {isBtn && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="almanac-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614]">
              <Wrench className="w-4 h-4 text-[#4e8d32]" />
              <span>เบ็ด 2 ระดับ: Rod → Fishing Pole</span>
            </div>
            <p className="text-xs text-[#5c3d22] leading-relaxed">
              รับเบ็ดเล็ก <strong>Fishing Rod</strong> จากเกร็กที่ท่าเรือ (ศุกร์–อาทิตย์
              07:00–10:00 / 19:00–22:00) จากนั้นเลี้ยงปลาในบ่อฟาร์มให้ครบ{' '}
              <strong>50 ตัว</strong> เกร็กจะมามอบ <strong>Fishing Pole</strong> ให้หน้าบ้าน!
            </p>
          </div>
          <div className="almanac-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614]">
              <Crown className="w-4 h-4 text-[#8f4f05]" />
              <span>6 ปลาในตำนาน (King Fish)</span>
            </div>
            <p className="text-xs text-[#5c3d22] leading-relaxed">
              เมื่อตกได้ครบทั้ง 6 ตัว (Catfish, Angler, Char, Squid, Red Sea Bream, Carp)
              จะบันทึกภาพพิมพ์ปลาและได้ตำแหน่ง <strong>Fisher King</strong> — ใช้เบ็ดใหญ่ Fishing Pole เพื่อเพิ่มโอกาสติดสูงสุด
            </p>
          </div>
          <div className="almanac-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614]">
              <AlertCircle className="w-4 h-4 text-[#9b2c4e]" />
              <span>ข้อควรระวังยอดฮิตที่พลาดกันบ่อย</span>
            </div>
            <p className="text-xs text-[#5c3d22] leading-relaxed">
              ยอดขายปลา 200 ตัวสำหรับ <strong>Red Sea Bream</strong> ต้องโยนลงกล่องส่งของ{' '}
              <strong>ด้วยมือโดยตรง</strong> (ใส่ตะกร้า/กระเป๋าม้าไม่นับ!) และเหยื่อปลาเล็กเรียก{' '}
              <strong>Squid</strong> มีผลแค่วันต่อวัน
            </p>
          </div>
        </div>
      )}

      {/* Collection Progress + Filter Card */}
      <div className="almanac-card p-5 space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#3b2614] inline-flex items-center gap-1.5">
              <Fish className="w-4 h-4 text-[#1d5478]" />
              <span>
                สมุดสะสมปลา ({gameTitle}): ตกได้แล้ว {caughtCount} / {collectibleFish.length} ชนิด ({progressPct}%)
              </span>
            </span>
            <span className="text-[11px] text-[#765638]">
              บันทึกอัตโนมัติในเบราว์เซอร์ (Export สำรองได้ในหน้า เครื่องมือคำนวณ)
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#efe2ca] border border-[#cfb289] overflow-hidden">
            <div
              className="h-full bg-[#1d5478] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Type Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setKindFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all ${
              kindFilter === 'ALL'
                ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614] shadow-[2px_2px_0px_#5c3d22]'
                : 'bg-[#f5ecdc] border-[#cfb289] text-[#6b4c30] hover:border-[#5c3d22]'
            }`}
          >
            ทั้งหมด ({parsedFish.length})
          </button>
          <button
            type="button"
            onClick={() => setKindFilter('REGULAR')}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all ${
              kindFilter === 'REGULAR'
                ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614] shadow-[2px_2px_0px_#5c3d22]'
                : 'bg-[#f5ecdc] border-[#cfb289] text-[#6b4c30] hover:border-[#5c3d22]'
            }`}
          >
            ปลาทั่วไป ({parsedFish.filter((f) => !f.isKing && !f.isTrash).length})
          </button>
          {hasKingFish && (
            <button
              type="button"
              onClick={() => setKindFilter('KING')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all ${
                kindFilter === 'KING'
                  ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614] shadow-[2px_2px_0px_#5c3d22]'
                  : 'bg-[#fef2cf] border-[#dfc17a] text-[#854d0e] hover:border-[#5c3d22]'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>ปลาในตำนาน King Fish ({parsedFish.filter((f) => f.isKing).length})</span>
            </button>
          )}
          {hasTrash && (
            <button
              type="button"
              onClick={() => setKindFilter('TRASH')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all ${
                kindFilter === 'TRASH'
                  ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614] shadow-[2px_2px_0px_#5c3d22]'
                  : 'bg-[#f5ecdc] border-[#cfb289] text-[#6b4c30] hover:border-[#5c3d22]'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>ขยะที่ตกเจอ ({parsedFish.filter((f) => f.isTrash).length})</span>
            </button>
          )}
        </div>

        {/* Search + Season + Spot */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อปลา จุดตก หรือเงื่อนไข เช่น ปลาใหญ่, Squid, กัปปะ..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={seasonFilter}
              onChange={(e) =>
                setSeasonFilter(e.target.value as Season | 'ALL_FILTER')
              }
              className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-medium"
            >
              <option value="ALL_FILTER">ทุกฤดูกาล</option>
              {(['SPRING', 'SUMMER', 'FALL', 'WINTER'] as Season[]).map((s) => (
                <option key={s} value={s}>
                  {SEASON_LABELS[s].th} ({SEASON_LABELS[s].en})
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-4 flex gap-2">
            <select
              value={spotFilter}
              onChange={(e) => setSpotFilter(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-medium"
            >
              <option value="ALL">ทุกจุดตกปลา ({allSpots.length})</option>
              {allSpots.map((spot) => (
                <option key={spot} value={spot}>
                  {spot}
                </option>
              ))}
            </select>
            {(search || kindFilter !== 'ALL' || seasonFilter !== 'ALL_FILTER' || spotFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setKindFilter('ALL');
                  setSeasonFilter('ALL_FILTER');
                  setSpotFilter('ALL');
                }}
                className="px-3 py-2 rounded-xl border-2 border-[#cfb289] bg-[#f5ecdc] text-[#5c3d22] hover:border-[#5c3d22] cursor-pointer"
                title="ล้างตัวกรอง"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Fish Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 almanac-card p-10 text-center text-sm text-[#8b6b49]">
            ไม่พบปลาที่ตรงกับตัวกรองที่เลือก
          </div>
        ) : (
          filtered.map(({ item, meta, isKing, isTrash, spots, uses }) => {
            const isDone = Boolean(caught[item.slug]);
            const sInfo = SEASON_LABELS[item.season];

            return (
              <div
                key={item.id}
                className={`rounded-2xl border-2 p-5 space-y-3.5 transition-all ${
                  isKing
                    ? isDone
                      ? 'border-[#4e8d32] bg-[#eef7e4] shadow-[3px_3px_0px_#9fc478]'
                      : 'border-[#8f4f05] bg-[#fffaf0] shadow-[4px_4px_0px_#e5be63]'
                    : isDone
                      ? 'border-[#4e8d32] bg-[#eef7e4] shadow-[3px_3px_0px_#9fc478]'
                      : 'almanac-card'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {!isTrash && (
                    <button
                      type="button"
                      onClick={() => toggleCaught(item.slug)}
                      className="mt-1 shrink-0 cursor-pointer hover:scale-110 transition-transform"
                      title={isDone ? 'ติ๊กออก' : 'ติ๊กตกได้แล้ว'}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-6 h-6 fill-[#4e8d32] text-white" />
                      ) : (
                        <Circle className="w-6 h-6 text-[#bfa27a]" />
                      )}
                    </button>
                  )}

                  {item.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.imageUrl}
                      alt={item.nameTh}
                      className="w-12 h-12 rounded-xl object-cover border-2 border-[#5c3d22] shrink-0 bg-white"
                    />
                  ) : (
                    <div
                      className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center shrink-0 ${
                        isKing
                          ? 'bg-[#fef2cf] border-[#8f4f05] text-[#8f4f05]'
                          : isTrash
                            ? 'bg-[#efe2ca] border-[#8b6b49] text-[#765638]'
                            : 'bg-[#e3f1fa] border-[#1d5478] text-[#1d5478]'
                      }`}
                    >
                      {isKing ? (
                        <Crown className="w-6 h-6" />
                      ) : isTrash ? (
                        <Trash2 className="w-5 h-5" />
                      ) : (
                        <Fish className="w-6 h-6" />
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3
                          className={`text-base font-bold ${
                            isDone
                              ? 'text-[#2f5414] line-through'
                              : 'text-[#3b2614]'
                          }`}
                        >
                          {item.nameTh}
                        </h3>
                        <div className="text-xs text-[#765638]">
                          {item.nameEn}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isKing && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#fef2cf] text-[#854d0e] border border-[#e5be63]">
                            <Crown className="w-3 h-3" /> King Fish
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${sInfo.badge}`}
                        >
                          <SeasonIcon season={item.season} className="w-3 h-3" />
                          {sInfo.th}
                        </span>
                        {item.sellPrice !== null && (
                          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#e6f3d8] text-[#2f5414] border border-[#9fc478]">
                            ขาย {item.sellPrice.toLocaleString()}G
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#4a311b] leading-relaxed">
                  {item.description}
                </p>

                {/* Fishing Conditions Box */}
                <div className="rounded-xl bg-[#f5ecdc] border border-[#d5bc96] p-3.5 space-y-2 text-xs">
                  {spots.length > 0 && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#1d5478] shrink-0 mt-0.5" />
                      <div className="flex flex-wrap gap-1.5">
                        {spots.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-lg bg-white border border-[#cfb289] text-[11px] font-semibold text-[#3b2614]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {meta.timeWindow && (
                    <div className="flex items-start gap-2 text-[#5c3d22]">
                      <Clock className="w-3.5 h-3.5 text-[#8f4f05] shrink-0 mt-0.5" />
                      <span>
                        <strong>เวลาที่เจอ:</strong> {meta.timeWindow}
                      </span>
                    </div>
                  )}

                  {meta.weather && (
                    <div className="flex items-start gap-2 text-[#5c3d22]">
                      <CloudSun className="w-3.5 h-3.5 text-[#4e8d32] shrink-0 mt-0.5" />
                      <span>
                        <strong>สภาพอากาศ / ฤดู:</strong> {meta.weather}
                      </span>
                    </div>
                  )}

                  {meta.rod && (
                    <div className="flex items-start gap-2 text-[#5c3d22]">
                      <Compass className="w-3.5 h-3.5 text-[#7b4f2b] shrink-0 mt-0.5" />
                      <span>
                        <strong>เบ็ดที่ใช้:</strong> {meta.rod}
                      </span>
                    </div>
                  )}
                </div>

                {meta.requirement && (
                  <div className="rounded-xl bg-[#fef2cf] border-2 border-[#e5be63] p-3 text-xs text-[#6d4013] leading-relaxed">
                    <strong className="text-[#854d0e]">เงื่อนไขปลดล็อกพิเศษ: </strong>
                    {meta.requirement}
                  </div>
                )}

                {uses.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {uses.map((u, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-[#e6f3d8]/75 border border-[#9fc478] text-[#2f5414] font-semibold"
                      >
                        {u}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Related Fishing Quests & Power Berries */}
      {fishingQuests.length > 0 && (
        <div className="almanac-card p-6 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-[#3b2614] flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#8f4f05]" />
            <span>เควสต์ Power Berry และความลับที่เกี่ยวกับการตกปลา ({fishingQuests.length})</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fishingQuests.map((q) => (
              <div
                key={q.id}
                className="rounded-xl bg-[#f5ecdc] border-2 border-[#d5bc96] p-4 space-y-2 text-xs"
              >
                <div className="font-bold text-sm text-[#3b2614]">
                  {q.titleTh}
                </div>
                <div className="text-[#5c3d22] leading-relaxed">
                  <strong>เงื่อนไข:</strong> {q.conditions}
                </div>
                <div className="text-[#2f5414] font-bold">
                  รางวัล: {q.reward}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
