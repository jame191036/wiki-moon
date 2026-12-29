'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Cake,
  Calendar as CalendarIcon,
  Clock,
  Gift,
  Heart,
  MapPin,
  Sparkles,
  Store,
  Trophy,
  XCircle,
} from 'lucide-react';
import type {
  CalendarEvent,
  CalendarSeason,
  GameCalendarResponse,
} from '@/types/wiki';
import {
  formatThaiSeason,
  QUEST_TYPE_LABELS,
  SEASON_LABELS,
  splitConditionItems,
} from '@/lib/labels';
import { NpcEmblemIcon, SeasonIcon } from '@/components/WikiIcons';

interface CalendarExplorerProps {
  gameSlug: string;
  calendar: GameCalendarResponse;
}

const SEASONS: CalendarSeason[] = ['SPRING', 'SUMMER', 'FALL', 'WINTER'];

type YearFilter = 'ALL' | 1 | 2 | 3;

const YEAR_OPTIONS: { key: YearFilter; label: string; hint: string }[] = [
  { key: 'ALL', label: 'ทุกปี (ปี 1–3)', hint: 'ดูภาพรวมทั้งหมด' },
  { key: 1, label: 'ปีที่ 1', hint: 'เริ่มเกม + ก่อสร้างสะพาน/บ่อน้ำพุร้อน' },
  { key: 2, label: 'ปีที่ 2', hint: 'รวมอีเวนต์ปี 1 + ปลดล็อกปี 2' },
  { key: 3, label: 'ปีที่ 3', hint: 'รวมอีเวนต์ต่อเนื่อง + ประเมิน Party Picture' },
];

const WEEKDAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const WEEKDAYS_FULL = [
  'วันอาทิตย์',
  'วันจันทร์',
  'วันอังคาร',
  'วันพุธ',
  'วันพฤหัสบดี',
  'วันศุกร์',
  'วันเสาร์',
];

function getCompactEventLabel(ev: CalendarEvent): string {
  if (ev.slotNote) {
    return ev.slotNote.replace(/\s*\([^)]*\)/g, '');
  }
  return ev.titleTh.replace(/\s*\([^)]*\)/g, '');
}

function isGirlPhotoEvent(ev: CalendarEvent): boolean {
  return ev.type === 'PHOTO_EVENT' && Boolean(ev.relatedNpcSlug);
}

export function CalendarExplorer({ gameSlug, calendar }: CalendarExplorerProps) {
  const [selectedYear, setSelectedYear] = useState<YearFilter>('ALL');
  const [season, setSeason] = useState<CalendarSeason>('SPRING');
  const [selectedDay, setSelectedDay] = useState<number>(8);
  const [showBirthdays, setShowBirthdays] = useState(true);
  const [showFixedEvents, setShowFixedEvents] = useState(true);
  const [showWindowEvents, setShowWindowEvents] = useState(true);
  const [showShops, setShowShops] = useState(true);

  const days = useMemo(
    () => Array.from({ length: calendar.daysPerSeason }, (_, i) => i + 1),
    [calendar.daysPerSeason],
  );

  function matchesSelectedYear(years: number[]) {
    if (selectedYear === 'ALL') return true;
    return years.includes(selectedYear);
  }

  const yearFilteredEvents = useMemo(
    () => calendar.events.filter((e) => matchesSelectedYear(e.years)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [calendar.events, selectedYear],
  );

  const seasonBirthdays = useMemo(
    () => calendar.birthdays.filter((b) => b.season === season),
    [calendar.birthdays, season],
  );

  const seasonEvents = useMemo(
    () => yearFilteredEvents.filter((e) => e.season === season),
    [yearFilteredEvents, season],
  );

  const seasonHighlights = useMemo(
    () =>
      (calendar.seasonalHighlights[season] ?? []).filter((h) =>
        matchesSelectedYear(h.years),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [calendar.seasonalHighlights, season, selectedYear],
  );

  function getWeekdayIndex(day: number) {
    // In Harvest Moon 64: Day 1 = Sunday (0), Day 2 = Monday (1), ..., Day 7 = Saturday (6)
    return (day - 1) % 7;
  }

  function getClosedShopsForDay(day: number, targetSeason: CalendarSeason) {
    const weekday = getWeekdayIndex(day);
    return calendar.shops.filter(
      (shop) =>
        shop.closedWeekdays.includes(weekday) ||
        shop.closedSeasons.includes(targetSeason),
    );
  }

  function getOpenShopsForDay(day: number, targetSeason: CalendarSeason) {
    const weekday = getWeekdayIndex(day);
    return calendar.shops.filter(
      (shop) =>
        !shop.closedWeekdays.includes(weekday) &&
        !shop.closedSeasons.includes(targetSeason),
    );
  }

  const selectedBirthdays = seasonBirthdays.filter((b) => b.day === selectedDay);
  const selectedDayAllEvents = seasonEvents.filter((e) => e.day === selectedDay);
  const selectedFixedEvents = selectedDayAllEvents.filter(
    (e) => e.scope === 'FIXED',
  );
  const selectedWindowEvents = selectedDayAllEvents.filter(
    (e) => e.scope === 'WINDOW',
  );
  const selectedClosedShops = getClosedShopsForDay(selectedDay, season);
  const selectedOpenShops = getOpenShopsForDay(selectedDay, season);
  const selectedWeekdayIdx = getWeekdayIndex(selectedDay);

  function handleSelectSeason(nextSeason: CalendarSeason) {
    setSeason(nextSeason);
    const firstFixedDay =
      [
        ...yearFilteredEvents
          .filter((e) => e.season === nextSeason && e.scope === 'FIXED')
          .map((e) => e.day),
        ...calendar.birthdays
          .filter((b) => b.season === nextSeason)
          .map((b) => b.day),
      ].sort((a, b) => a - b)[0] ?? 1;
    setSelectedDay(firstFixedDay);
  }

  function renderInspectorEventCard(ev: CalendarEvent) {
    const typeInfo = QUEST_TYPE_LABELS[ev.type];
    const conditionList = splitConditionItems(ev.conditions);
    const girlPhoto = isGirlPhotoEvent(ev);

    return (
      <div
        key={`${ev.questId}-${ev.day}-${ev.scope}`}
        className={`rounded-xl border-2 p-3.5 space-y-2 ${
          girlPhoto
            ? 'bg-[#fde7ee]/65 border-[#e39ab2]'
            : ev.scope === 'WINDOW'
              ? 'bg-[#eef3fc] border-[#a5bde0]'
              : 'bg-[#fef4d8] border-[#e2c275]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeInfo.badge}`}
          >
            {typeInfo.label}
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#efe2ca] text-[#4c2e16] border border-[#cfb289]">
            {ev.yearBadge}
          </span>
          {ev.scope === 'WINDOW' && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#214b7a] border border-[#9dbfe3]">
              เกิดได้หลายวัน
            </span>
          )}
          {ev.missable && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fbe1e1] text-[#8e1b1b] border border-[#e09393]">
              <AlertCircle className="w-2.5 h-2.5" /> พลาดได้
            </span>
          )}
        </div>

        <div className="font-bold text-sm text-[#3b2614]">{ev.titleTh}</div>

        {ev.slotNote && (
          <div className="text-xs font-bold text-[#781f3b] bg-white/80 border border-[#e8c6d1] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
            {girlPhoto ? (
              <Heart className="w-3.5 h-3.5 fill-[#c94a6a] text-[#9b2c4e] shrink-0" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-[#854d0e] shrink-0" />
            )}
            <span>{ev.slotNote}</span>
          </div>
        )}

        <div className="space-y-1 text-xs">
          {ev.dayLabel && (
            <div className="text-[#854d0e] font-bold flex items-start gap-1.5">
              <CalendarIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>ช่วงเวลา: {ev.dayLabel}</span>
            </div>
          )}
          {ev.location && (
            <div className="text-[#2f5414] font-semibold flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{ev.location}</span>
            </div>
          )}
        </div>

        <div className="text-xs text-[#5c3d22] leading-relaxed bg-white/75 rounded-lg p-2.5 border border-[#e3d2b6]">
          <div className="font-bold text-[#4c2e16] mb-1">เงื่อนไข:</div>
          <ul className="list-disc pl-4 space-y-1">
            {conditionList.map((cond, idx) => (
              <li key={idx}>{cond}</li>
            ))}
          </ul>
        </div>

        <div className="text-xs text-[#854d0e] bg-white/85 rounded-lg p-2 border border-[#ead294] flex items-start gap-1.5">
          <Gift className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{ev.reward}</span>
        </div>

        {ev.relatedNpcSlug && ev.relatedNpcNameTh && (
          <Link
            href={`/games/${gameSlug}/npcs/${ev.relatedNpcSlug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#9b2c4e] hover:underline pt-0.5"
          >
            <span>ดูตารางเวลา & ของโปรด {ev.relatedNpcNameTh}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Year Selector + Season Ribbon Tabs & Layer Toggles */}
      <div className="almanac-card p-4 sm:p-5 space-y-4">
        {/* Year Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-dashed border-[#e3d2b6]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#5c3d22] mr-1">
              เลือกปีที่กำลังเล่น:
            </span>
            {YEAR_OPTIONS.map((opt) => {
              const active = selectedYear === opt.key;
              return (
                <button
                  key={String(opt.key)}
                  type="button"
                  onClick={() => setSelectedYear(opt.key)}
                  className={`px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4e8d32] border-[#2f5414] text-white shadow-[2px_2px_0px_#2f5414]'
                      : 'bg-[#fffaf0] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22] hover:bg-[#fef4d8]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <div className="text-xs font-semibold text-[#765638]">
            {YEAR_OPTIONS.find((o) => o.key === selectedYear)?.hint}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SEASONS.map((s) => {
            const info = SEASON_LABELS[s];
            const active = season === s;
            const bCount = calendar.birthdays.filter((b) => b.season === s).length;
            const eCount = new Set(
              yearFilteredEvents.filter((e) => e.season === s).map((e) => e.questId),
            ).size;

            return (
              <button
                key={s}
                type="button"
                onClick={() => handleSelectSeason(s)}
                className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614] shadow-[3px_3px_0px_#5c3d22]'
                    : 'bg-[#f5ecdc] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22] hover:bg-[#fef4d8]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-sm">
                    <SeasonIcon season={s} className="w-4 h-4" />
                    <span>{info.th}</span>
                  </span>
                  <span className="text-[11px] font-semibold opacity-75">
                    {info.en}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2.5 text-[11px] font-semibold opacity-85">
                  <span className="inline-flex items-center gap-1">
                    <Cake className="w-3 h-3" /> {bCount} วันเกิด
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Trophy className="w-3 h-3" /> {eCount} อีเวนต์
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Display Layer Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-dashed border-[#e3d2b6] text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#765638]">แสดงข้อมูลบนปฏิทิน:</span>
            <button
              type="button"
              onClick={() => setShowBirthdays((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-bold transition-colors cursor-pointer ${
                showBirthdays
                  ? 'bg-[#fde7ee] text-[#9b2c4e] border-[#e39ab2]'
                  : 'bg-[#f5ecdc] text-[#8b6b49] border-[#d5bc96]'
              }`}
            >
              <Cake className="w-3.5 h-3.5" /> วันเกิด NPC
            </button>
            <button
              type="button"
              onClick={() => setShowFixedEvents((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-bold transition-colors cursor-pointer ${
                showFixedEvents
                  ? 'bg-[#fef2cf] text-[#854d0e] border-[#e5be63]'
                  : 'bg-[#f5ecdc] text-[#8b6b49] border-[#d5bc96]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> เทศกาล & อีเวนต์ระบุวัน
            </button>
            <button
              type="button"
              onClick={() => setShowWindowEvents((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-bold transition-colors cursor-pointer ${
                showWindowEvents
                  ? 'bg-[#e3effa] text-[#214b7a] border-[#9dbfe3]'
                  : 'bg-[#f5ecdc] text-[#8b6b49] border-[#d5bc96]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" /> อีเวนต์เกิดได้หลายวัน (5 สาว / ตลอดฤดู)
            </button>
            <button
              type="button"
              onClick={() => setShowShops((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-bold transition-colors cursor-pointer ${
                showShops
                  ? 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]'
                  : 'bg-[#f5ecdc] text-[#8b6b49] border-[#d5bc96]'
              }`}
            >
              <Store className="w-3.5 h-3.5" /> วันปิดร้านค้า
            </button>
          </div>
          <span className="text-[#765638]">
            คลิกที่วันใดก็ได้เพื่อดูทุกอีเวนต์ที่เกิดได้ในวันนั้น
          </span>
        </div>
      </div>

      {/* Main Split: 30-Day Grid (Left) + Day Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 30-Day Almanac Grid */}
        <div className="lg:col-span-8 xl:col-span-9 almanac-card overflow-hidden">
          <div className="bg-[#7b4f2b] border-b-2 border-[#4c2e16] px-5 py-3.5 text-[#fff8eb] flex items-center justify-between">
            <div className="font-bold text-base flex items-center gap-2">
              <SeasonIcon season={season} className="w-5 h-5 text-[#f5c451]" />
              <span>
                ปฏิทิน{formatThaiSeason(season)} ({SEASON_LABELS[season].en}) —{' '}
                {selectedYear === 'ALL' ? 'ทุกปี' : `ปีที่ ${selectedYear}`} (30 วัน)
              </span>
            </div>
            <span className="text-xs text-[#f3d7ad]">
              วันที่ 1 = วันอาทิตย์
            </span>
          </div>

          <div className="p-3 sm:p-5">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-2 mb-2.5 text-center text-xs sm:text-sm font-bold">
              {WEEKDAYS_SHORT.map((dayName, idx) => (
                <div
                  key={dayName}
                  className={`py-2 rounded-xl border ${
                    idx === 0 || idx === 6
                      ? 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]'
                      : 'bg-[#efe2ca] text-[#4c2e16] border-[#d5bc96]'
                  }`}
                >
                  <span className="sm:hidden">{dayName}</span>
                  <span className="hidden sm:inline">{WEEKDAYS_FULL[idx]}</span>
                </div>
              ))}
            </div>

            {/* 30 Day Cells */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((day) => {
                const dayBirthdays = showBirthdays
                  ? seasonBirthdays.filter((b) => b.day === day)
                  : [];
                const dayFixed = showFixedEvents
                  ? seasonEvents.filter(
                      (e) => e.day === day && e.scope === 'FIXED',
                    )
                  : [];
                const dayWindow = showWindowEvents
                  ? seasonEvents.filter(
                      (e) => e.day === day && e.scope === 'WINDOW',
                    )
                  : [];
                const closedShops = showShops
                  ? getClosedShopsForDay(day, season)
                  : [];

                // Prioritize Bachelorette photo events first among window events
                const sortedWindow = [...dayWindow].sort((a, b) => {
                  const aGirl = isGirlPhotoEvent(a) ? 0 : 1;
                  const bGirl = isGirlPhotoEvent(b) ? 0 : 1;
                  return aGirl - bGirl;
                });

                const isSelected = selectedDay === day;
                const hasFixedHighlight =
                  dayBirthdays.length > 0 || dayFixed.length > 0;

                // Show up to 3 chips cleanly in cell; keep overflow badge
                type CellChip = {
                  key: string;
                  label: string;
                  kind: 'birthday' | 'fixed' | 'girl-window' | 'window';
                };
                const chips: CellChip[] = [
                  ...dayBirthdays.map((b) => ({
                    key: `b-${b.npcId}`,
                    label: `วันเกิด ${b.nameTh}`,
                    kind: 'birthday' as const,
                  })),
                  ...dayFixed.map((ev) => ({
                    key: `f-${ev.questId}-${day}`,
                    label: getCompactEventLabel(ev),
                    kind: isGirlPhotoEvent(ev)
                      ? ('girl-window' as const)
                      : ('fixed' as const),
                  })),
                  ...sortedWindow.map((ev) => ({
                    key: `w-${ev.questId}-${day}`,
                    label: getCompactEventLabel(ev),
                    kind: isGirlPhotoEvent(ev)
                      ? ('girl-window' as const)
                      : ('window' as const),
                  })),
                ];

                const visibleChips = chips.slice(0, 3);
                const overflowCount = Math.max(0, chips.length - visibleChips.length);

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`min-h-[124px] sm:min-h-[138px] xl:min-h-[150px] p-2 sm:p-2.5 rounded-xl border-2 text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#fef4d8] border-[#4c2e16] shadow-[4px_4px_0px_#5c3d22] -translate-y-0.5'
                        : hasFixedHighlight
                          ? 'bg-white border-[#c8ab80] hover:border-[#5c3d22]'
                          : 'bg-[#fffaf0]/90 border-[#e3d2b6] hover:border-[#bfa27a]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span
                        className={`text-sm sm:text-base xl:text-lg font-extrabold leading-none ${
                          isSelected ? 'text-[#3b2614]' : 'text-[#5c3d22]'
                        }`}
                      >
                        {day}
                      </span>
                      {showShops && closedShops.length > 0 && (
                        <span
                          className="text-[10px] xl:text-[11px] font-bold text-[#9b2c4e] bg-[#fde7ee] border border-[#f0c0d0] px-1.5 py-0.5 rounded-md leading-none shrink-0"
                          title={`ร้านปิดทำการ ${closedShops.length} แห่ง`}
                        >
                          <span className="xl:hidden">-{closedShops.length}</span>
                          <span className="hidden xl:inline">
                            ปิด {closedShops.length}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 mt-1.5">
                      {visibleChips.map((chip) => {
                        if (chip.kind === 'birthday') {
                          return (
                            <div
                              key={chip.key}
                              className="flex items-start gap-1 text-[11px] font-bold bg-[#fde7ee] text-[#9b2c4e] border border-[#e8a8bd] rounded-md px-1.5 py-0.5 leading-snug"
                            >
                              <Cake className="w-3 h-3 shrink-0 mt-0.5" />
                              <span className="line-clamp-1 hidden sm:inline">
                                {chip.label}
                              </span>
                            </div>
                          );
                        }
                        if (chip.kind === 'fixed') {
                          return (
                            <div
                              key={chip.key}
                              className="flex items-start gap-1 text-[11px] font-bold bg-[#fef2cf] text-[#854d0e] border border-[#e5be63] rounded-md px-1.5 py-0.5 leading-snug"
                            >
                              <Trophy className="w-3 h-3 shrink-0 mt-0.5" />
                              <span className="line-clamp-1 hidden sm:inline">
                                {chip.label}
                              </span>
                            </div>
                          );
                        }
                        if (chip.kind === 'girl-window') {
                          return (
                            <div
                              key={chip.key}
                              className="flex items-start gap-1 text-[11px] font-bold bg-[#fce7f3] text-[#9d174d] border border-[#f4b6d2] rounded-md px-1.5 py-0.5 leading-snug"
                            >
                              <Heart className="w-3 h-3 fill-[#db2777] text-[#9d174d] shrink-0 mt-0.5" />
                              <span className="line-clamp-1 hidden sm:inline">
                                {chip.label}
                              </span>
                            </div>
                          );
                        }
                        return (
                          <div
                            key={chip.key}
                            className="flex items-start gap-1 text-[11px] font-semibold bg-[#e8f1fb] text-[#214b7a] border border-[#b4cde8] rounded-md px-1.5 py-0.5 leading-snug"
                          >
                            <Sparkles className="w-3 h-3 shrink-0 mt-0.5" />
                            <span className="line-clamp-1 hidden sm:inline">
                              {chip.label}
                            </span>
                          </div>
                        );
                      })}
                      {overflowCount > 0 && (
                        <div className="text-[10px] font-bold text-[#765638] pl-1">
                          +{overflowCount} อีเวนต์ (คลิกดู)
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sticky Day Inspector */}
        <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-32 almanac-card-deep overflow-hidden">
          <div className="bg-[#efe2ca] border-b-2 border-[#5c3d22] px-5 py-4">
            <div className="text-xs font-bold text-[#765638] flex items-center gap-1.5">
              <CalendarIcon className="w-3.5 h-3.5 text-[#4e8d32]" />
              <span>{WEEKDAYS_FULL[selectedWeekdayIdx]}</span>
            </div>
            <h2 className="text-xl font-bold text-[#3b2614] mt-0.5">
              วันที่ {selectedDay} {formatThaiSeason(season)}
              {selectedYear !== 'ALL' && (
                <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-[#4e8d32] text-white align-middle">
                  ปีที่ {selectedYear}
                </span>
              )}
            </h2>
          </div>

          <div className="p-5 space-y-5 max-h-[72vh] overflow-y-auto">
            {/* Birthdays Today */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#9b2c4e] flex items-center gap-1.5 uppercase tracking-wide">
                <Cake className="w-4 h-4" />
                <span>วันเกิดวันนี้ ({selectedBirthdays.length})</span>
              </div>

              {selectedBirthdays.length === 0 ? (
                <div className="text-xs text-[#8b6b49] bg-[#f5ecdc] rounded-xl p-3 border border-[#e3d2b6]">
                  ไม่มีวันเกิดชาวเมืองในวันนี้
                </div>
              ) : (
                selectedBirthdays.map((b) => (
                  <Link
                    key={b.npcId}
                    href={`/games/${gameSlug}/npcs/${b.slug}`}
                    className="block rounded-xl bg-[#fde7ee]/60 border-2 border-[#e39ab2] p-3.5 hover:bg-[#fde7ee] transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-white border border-[#e39ab2] text-[#9b2c4e] flex items-center justify-center shrink-0">
                          <NpcEmblemIcon slug={b.slug} role={b.role} className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[#3b2614]">
                            {b.nameTh} ({b.nameEn})
                          </div>
                          <div className="text-[11px] text-[#765638]">
                            {b.location}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#9b2c4e] shrink-0" />
                    </div>

                    {b.lovedGifts.length > 0 && (
                      <div className="text-xs text-[#6b1a34] bg-white/80 rounded-lg p-2 border border-[#f0c0d0]">
                        <div className="font-bold flex items-center gap-1 mb-1">
                          <Heart className="w-3 h-3 fill-[#c94a6a] text-[#9b2c4e]" />
                          ของขวัญที่ควรเตรียม:
                        </div>
                        <div>{b.lovedGifts.join(', ')}</div>
                      </div>
                    )}
                  </Link>
                ))
              )}
            </div>

            {/* Fixed-Date Festivals & Events Today */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#854d0e] flex items-center gap-1.5 uppercase tracking-wide">
                <Trophy className="w-4 h-4" />
                <span>เทศกาล & อีเวนต์ระบุวัน ({selectedFixedEvents.length})</span>
              </div>

              {selectedFixedEvents.length === 0 ? (
                <div className="text-xs text-[#8b6b49] bg-[#f5ecdc] rounded-xl p-3 border border-[#e3d2b6]">
                  ไม่มีเทศกาลหรืออีเวนต์ฟิกซ์วันในวันนี้
                </div>
              ) : (
                selectedFixedEvents.map(renderInspectorEventCard)
              )}
            </div>

            {/* Multi-day / Triggerable Window Events Today (5 Girls + Seasonal) */}
            {selectedWindowEvents.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#214b7a] flex items-center gap-1.5 uppercase tracking-wide">
                  <Heart className="w-4 h-4 text-[#9b2c4e]" />
                  <span>
                    อีเวนต์ที่เกิดได้ในวันนี้ ({selectedWindowEvents.length})
                  </span>
                </div>
                {selectedWindowEvents.map(renderInspectorEventCard)}
              </div>
            )}

            {/* Shop Status Today */}
            <div className="space-y-2.5 pt-2 border-t-2 border-dashed border-[#d8be98]">
              <div className="text-xs font-bold text-[#4c2e16] flex items-center gap-1.5 uppercase tracking-wide">
                <Store className="w-4 h-4 text-[#4e8d32]" />
                <span>สถานะร้านค้า ({WEEKDAYS_FULL[selectedWeekdayIdx]})</span>
              </div>

              {selectedClosedShops.length > 0 && (
                <div className="rounded-xl bg-[#fde7ee]/70 border border-[#e39ab2] p-3 space-y-1.5">
                  <div className="text-xs font-bold text-[#9b2c4e] flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> ปิดทำการวันนี้ ({selectedClosedShops.length} แห่ง)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedClosedShops.map((shop) => (
                      <span
                        key={shop.id}
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white text-[#781f3b] border border-[#e8a8bd]"
                      >
                        {shop.nameTh}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-[#e6f3d8]/70 border border-[#9fc478] p-3 space-y-1.5">
                <div className="text-xs font-bold text-[#2f5414] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> เปิดให้บริการ ({selectedOpenShops.length} แห่ง)
                </div>
                <div className="space-y-1 text-[11px] text-[#2c4c15]">
                  {selectedOpenShops.map((shop) => (
                    <div
                      key={shop.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="font-semibold truncate">{shop.nameTh}</span>
                      <span className="text-[#4a6f2a] shrink-0">
                        {shop.openHours}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Season-wide Events Summary */}
      {seasonHighlights.length > 0 && (
        <section className="almanac-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-[#3b2614] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#8f4f05]" />
              <span>
                สรุปอีเวนต์ที่เกิดได้หลายวันใน{formatThaiSeason(season)}
              </span>
            </h3>
            <Link
              href={`/games/${gameSlug}/quests`}
              className="text-xs font-bold text-[#4e8d32] hover:underline inline-flex items-center gap-1"
            >
              <span>ดูทั้งหมดและติ๊ก Checklist</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {seasonHighlights.map((item) => (
              <div
                key={item.questId}
                className="rounded-xl bg-[#f5ecdc] border-2 border-[#cfb289] p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-sm text-[#3b2614]">
                    {item.titleTh}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#cfb289] text-[#5c3d22] shrink-0">
                    {item.yearBadge}
                  </span>
                </div>
                <div className="text-[11px] font-bold text-[#854d0e]">
                  {item.dayLabel}
                </div>
                <div className="text-xs text-[#6b4c30]">
                  <strong>รางวัล:</strong> {item.reward}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
