'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Cake,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Compass,
  Gift,
  Heart,
  MapPin,
  Plus,
  Sparkles,
  Sprout,
  Star,
  StickyNote,
  Store,
  Trash2,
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
import {
  advanceGameDate,
  CalendarCompanionBar,
  type CurrentGameDate,
} from '@/components/CalendarCompanionBar';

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
  const [selectedYear, setSelectedYear] = useState<YearFilter>(1);
  const [season, setSeason] = useState<CalendarSeason>('SPRING');
  const [selectedDay, setSelectedDay] = useState<number>(8);

  // Layer toggles
  const [showBirthdays, setShowBirthdays] = useState(true);
  const [showFixedEvents, setShowFixedEvents] = useState(true);
  const [showWindowEvents, setShowWindowEvents] = useState(true);
  const [showCropDeadlines, setShowCropDeadlines] = useState(true);
  const [showShops, setShowShops] = useState(true);

  // Companion persisted state (localStorage)
  const [currentDate, setCurrentDate] = useState<CurrentGameDate>({
    year: 1,
    season: 'SPRING',
    day: 1,
  });
  const [playerBirthdaySeason, setPlayerBirthdaySeason] =
    useState<CalendarSeason | null>(null);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});
  const [dayNotes, setDayNotes] = useState<Record<string, string[]>>({});
  const [noteInput, setNoteInput] = useState('');
  const [expandedHighlightIds, setExpandedHighlightIds] = useState<
    Record<string, boolean>
  >({});
  const [isHighlightsCollapsed, setIsHighlightsCollapsed] = useState(false);

  const checklistStorageKey = `wiki-moon-checklist-${gameSlug}`;
  const currentDateStorageKey = `wiki-moon-current-date-${gameSlug}`;
  const birthdayStorageKey = `wiki-moon-player-birthday-${gameSlug}`;
  const notesStorageKey = `wiki-moon-calendar-notes-${gameSlug}`;

  useEffect(() => {
    try {
      const savedChecklist = window.localStorage.getItem(checklistStorageKey);
      if (savedChecklist) {
        setCompletedIds(JSON.parse(savedChecklist) as Record<string, boolean>);
      }
      const savedDate = window.localStorage.getItem(currentDateStorageKey);
      if (savedDate) {
        const parsed = JSON.parse(savedDate) as CurrentGameDate;
        if (parsed.year && parsed.season && parsed.day) {
          setCurrentDate(parsed);
          setSelectedYear(parsed.year);
          setSeason(parsed.season);
          setSelectedDay(parsed.day);
        }
      }
      const savedBday = window.localStorage.getItem(birthdayStorageKey);
      if (savedBday) {
        setPlayerBirthdaySeason(savedBday as CalendarSeason);
      }
      const savedNotes = window.localStorage.getItem(notesStorageKey);
      if (savedNotes) {
        setDayNotes(JSON.parse(savedNotes) as Record<string, string[]>);
      }
    } catch {
      // ignore storage read errors
    }
  }, [
    checklistStorageKey,
    currentDateStorageKey,
    birthdayStorageKey,
    notesStorageKey,
  ]);

  function updateCurrentDate(next: CurrentGameDate) {
    setCurrentDate(next);
    try {
      window.localStorage.setItem(currentDateStorageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function handleSetCurrentDateAndSync(next: CurrentGameDate) {
    updateCurrentDate(next);
    setSelectedYear(next.year);
    setSeason(next.season);
    setSelectedDay(next.day);
  }

  function handleStepDay(delta: number) {
    const next = advanceGameDate(currentDate, delta);
    handleSetCurrentDateAndSync(next);
  }

  function handleJumpToDate(target: CurrentGameDate) {
    setSelectedYear(target.year);
    setSeason(target.season);
    setSelectedDay(target.day);
  }

  function handleChangePlayerBirthday(next: CalendarSeason | null) {
    setPlayerBirthdaySeason(next);
    try {
      if (next) {
        window.localStorage.setItem(birthdayStorageKey, next);
      } else {
        window.localStorage.removeItem(birthdayStorageKey);
      }
    } catch {
      // ignore
    }
  }

  function toggleCompleted(questId: string) {
    setCompletedIds((prev) => {
      const next = { ...prev, [questId]: !prev[questId] };
      try {
        window.localStorage.setItem(checklistStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function getNoteKey(targetYear: YearFilter, targetSeason: CalendarSeason, day: number) {
    const yr = targetYear === 'ALL' ? currentDate.year : targetYear;
    return `Y${yr}-${targetSeason}-${day}`;
  }

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    const key = getNoteKey(selectedYear, season, selectedDay);
    setDayNotes((prev) => {
      const existing = prev[key] ?? [];
      const next = { ...prev, [key]: [...existing, trimmed] };
      try {
        window.localStorage.setItem(notesStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setNoteInput('');
  }

  function handleDeleteNote(idx: number) {
    const key = getNoteKey(selectedYear, season, selectedDay);
    setDayNotes((prev) => {
      const existing = prev[key] ?? [];
      const updated = existing.filter((_, i) => i !== idx);
      const next = { ...prev };
      if (updated.length > 0) {
        next[key] = updated;
      } else {
        delete next[key];
      }
      try {
        window.localStorage.setItem(notesStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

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

  const seasonCrops = useMemo(
    () => calendar.cropDeadlines.filter((c) => c.season === season),
    [calendar.cropDeadlines, season],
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
  const selectedCropDeadlines = seasonCrops.filter(
    (c) => c.lastPlantDay === selectedDay,
  );
  const selectedClosedShops = getClosedShopsForDay(selectedDay, season);
  const selectedOpenShops = getOpenShopsForDay(selectedDay, season);
  const selectedWeekdayIdx = getWeekdayIndex(selectedDay);
  const isPlayerBirthdaySelected =
    playerBirthdaySeason === season && selectedDay === 25;
  const activeNoteKey = getNoteKey(selectedYear, season, selectedDay);
  const selectedNotes = dayNotes[activeNoteKey] ?? [];
  const isViewingCurrentDay =
    (selectedYear === 'ALL' || selectedYear === currentDate.year) &&
    season === currentDate.season &&
    selectedDay === currentDate.day;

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
    const isDone = Boolean(completedIds[ev.questId]);

    return (
      <div
        key={`${ev.questId}-${ev.day}-${ev.scope}`}
        className={`rounded-xl border-2 p-3.5 space-y-2 transition-all ${
          isDone
            ? 'bg-[#eef7e4] border-[#6ca346] opacity-90'
            : ev.isReminder
              ? 'bg-[#e6f3d8]/80 border-[#6ca346]'
              : girlPhoto
                ? 'bg-[#fde7ee]/65 border-[#e39ab2]'
                : ev.scope === 'WINDOW'
                  ? 'bg-[#eef3fc] border-[#a5bde0]'
                  : 'bg-[#fef4d8] border-[#e2c275]'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {ev.isReminder ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#4e8d32] text-white">
                <Bell className="w-2.5 h-2.5" /> เตือนสมัครล่วงหน้า
              </span>
            ) : (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeInfo.badge}`}
              >
                {typeInfo.label}
              </span>
            )}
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

          {/* Synced Checklist Button */}
          <button
            type="button"
            onClick={() => toggleCompleted(ev.questId)}
            className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-white/85 border border-[#bfa27a] hover:border-[#4e8d32] text-[#2f5414] shrink-0 cursor-pointer"
            title={
              isDone
                ? 'ยกเลิกติ๊กสำเร็จ (ซิงก์กับหน้าเควสต์)'
                : 'ติ๊กทำสำเร็จแล้ว (ซิงก์กับหน้าเควสต์)'
            }
          >
            {isDone ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 fill-[#4e8d32] text-white" />
                <span>ผ่านแล้ว</span>
              </>
            ) : (
              <>
                <Circle className="w-3.5 h-3.5 text-[#8b6b49]" />
                <span>ติ๊กผ่าน</span>
              </>
            )}
          </button>
        </div>

        <div
          className={`font-bold text-sm ${
            isDone ? 'line-through text-[#5a7048]' : 'text-[#3b2614]'
          }`}
        >
          {ev.titleTh}
        </div>

        {ev.slotNote && (
          <div className="text-xs font-bold text-[#781f3b] bg-white/80 border border-[#e8c6d1] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
            {ev.isReminder ? (
              <Bell className="w-3.5 h-3.5 text-[#2f5414] shrink-0" />
            ) : girlPhoto ? (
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
      {/* Companion Mode Bar: Current Game Day + Upcoming 5 Days + Player Birthday */}
      <CalendarCompanionBar
        gameSlug={gameSlug}
        calendar={calendar}
        currentDate={currentDate}
        playerBirthdaySeason={playerBirthdaySeason}
        completedIds={completedIds}
        onSetCurrentDate={handleSetCurrentDateAndSync}
        onStepDay={handleStepDay}
        onJumpToDate={handleJumpToDate}
        onChangePlayerBirthday={handleChangePlayerBirthday}
      />

      {/* Year Selector + Season Ribbon Tabs & Layer Toggles */}
      <div className="almanac-card p-4 sm:p-5 space-y-4">
        {/* Year Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-dashed border-[#e3d2b6]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#5c3d22] mr-1">
              เลือกปีที่ดูบนปฏิทิน:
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
            <span className="font-bold text-[#765638]">แสดงเลเยอร์:</span>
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
              <Trophy className="w-3.5 h-3.5" /> เทศกาล / อีเวนต์ระบุวัน / สมัครแข่ง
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
              <Heart className="w-3.5 h-3.5" /> อีเวนต์หลายวัน (5 สาว / ฤดู)
            </button>
            <button
              type="button"
              onClick={() => setShowCropDeadlines((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-bold transition-colors cursor-pointer ${
                showCropDeadlines
                  ? 'bg-[#e6f3d8] text-[#2f5414] border-[#6ca346]'
                  : 'bg-[#f5ecdc] text-[#8b6b49] border-[#d5bc96]'
              }`}
            >
              <Sprout className="w-3.5 h-3.5" /> วันสุดท้ายปลูกผัก
            </button>
            <button
              type="button"
              onClick={() => setShowShops((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-bold transition-colors cursor-pointer ${
                showShops
                  ? 'bg-[#efe2ca] text-[#4c2e16] border-[#bfa27a]'
                  : 'bg-[#f5ecdc] text-[#8b6b49] border-[#d5bc96]'
              }`}
            >
              <Store className="w-3.5 h-3.5" /> วันปิดร้านค้า
            </button>
          </div>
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
            <span className="text-xs text-[#f3d7ad]">วันที่ 1 = วันอาทิตย์</span>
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
                const dayCrops = showCropDeadlines
                  ? seasonCrops.filter((c) => c.lastPlantDay === day)
                  : [];
                const closedShops = showShops
                  ? getClosedShopsForDay(day, season)
                  : [];

                const sortedWindow = [...dayWindow].sort((a, b) => {
                  const aGirl = isGirlPhotoEvent(a) ? 0 : 1;
                  const bGirl = isGirlPhotoEvent(b) ? 0 : 1;
                  return aGirl - bGirl;
                });

                const isSelected = selectedDay === day;
                const isTodayCell =
                  (selectedYear === 'ALL' || selectedYear === currentDate.year) &&
                  season === currentDate.season &&
                  day === currentDate.day;
                const isPlayerBdayCell =
                  playerBirthdaySeason === season && day === 25;
                const cellNoteCount = (
                  dayNotes[getNoteKey(selectedYear, season, day)] ?? []
                ).length;

                const hasFixedHighlight =
                  dayBirthdays.length > 0 ||
                  dayFixed.length > 0 ||
                  dayCrops.length > 0 ||
                  isPlayerBdayCell;

                type CellChip = {
                  key: string;
                  label: string;
                  done?: boolean;
                  kind:
                    | 'player-birthday'
                    | 'birthday'
                    | 'reminder'
                    | 'fixed'
                    | 'crop'
                    | 'girl-window'
                    | 'window';
                };

                const chips: CellChip[] = [
                  ...(isPlayerBdayCell
                    ? [
                        {
                          key: `pbday-${day}`,
                          label: 'วันเกิดฉัน!',
                          kind: 'player-birthday' as const,
                        },
                      ]
                    : []),
                  ...dayBirthdays.map((b) => ({
                    key: `b-${b.npcId}`,
                    label: `วันเกิด ${b.nameTh}`,
                    kind: 'birthday' as const,
                  })),
                  ...dayFixed.map((ev) => ({
                    key: `f-${ev.questId}-${day}`,
                    label: getCompactEventLabel(ev),
                    done: Boolean(completedIds[ev.questId]),
                    kind: ev.isReminder
                      ? ('reminder' as const)
                      : isGirlPhotoEvent(ev)
                        ? ('girl-window' as const)
                        : ('fixed' as const),
                  })),
                  ...dayCrops.map((c) => ({
                    key: `c-${c.itemId}`,
                    label: `วันท้ายปลูก: ${c.nameTh}`,
                    kind: 'crop' as const,
                  })),
                  ...sortedWindow.map((ev) => ({
                    key: `w-${ev.questId}-${day}`,
                    label: getCompactEventLabel(ev),
                    done: Boolean(completedIds[ev.questId]),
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
                    className={`min-h-[126px] sm:min-h-[140px] xl:min-h-[152px] p-2 sm:p-2.5 rounded-xl border-2 text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isTodayCell
                        ? 'bg-[#e6f3d8] border-[#2f5414] ring-2 ring-[#4e8d32]/40 shadow-[4px_4px_0px_#2f5414]'
                        : isSelected
                          ? 'bg-[#fef4d8] border-[#4c2e16] shadow-[4px_4px_0px_#5c3d22] -translate-y-0.5'
                          : hasFixedHighlight
                            ? 'bg-white border-[#c8ab80] hover:border-[#5c3d22]'
                            : 'bg-[#fffaf0]/90 border-[#e3d2b6] hover:border-[#bfa27a]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <span
                          className={`text-sm sm:text-base xl:text-lg font-extrabold leading-none ${
                            isTodayCell
                              ? 'text-[#2f5414]'
                              : isSelected
                                ? 'text-[#3b2614]'
                                : 'text-[#5c3d22]'
                          }`}
                        >
                          {day}
                        </span>
                        {isTodayCell && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#4e8d32] text-white leading-none">
                            วันนี้
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {cellNoteCount > 0 && (
                          <span
                            className="inline-flex items-center text-[#8f4f05] bg-[#fef2cf] border border-[#e5be63] px-1 py-0.5 rounded"
                            title={`มีโน้ตส่วนตัว ${cellNoteCount} รายการ`}
                          >
                            <StickyNote className="w-2.5 h-2.5" />
                          </span>
                        )}
                        {showShops && closedShops.length > 0 && (
                          <span
                            className="text-[10px] xl:text-[11px] font-bold text-[#9b2c4e] bg-[#fde7ee] border border-[#f0c0d0] px-1.5 py-0.5 rounded-md leading-none"
                            title={`ร้านปิดทำการ ${closedShops.length} แห่ง`}
                          >
                            <span className="xl:hidden">-{closedShops.length}</span>
                            <span className="hidden xl:inline">
                              ปิด {closedShops.length}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1 mt-1.5">
                      {visibleChips.map((chip) => {
                        const doneClass = chip.done
                          ? 'line-through opacity-60'
                          : '';

                        if (chip.kind === 'player-birthday') {
                          return (
                            <div
                              key={chip.key}
                              className="flex items-start gap-1 text-[11px] font-bold bg-[#f5c451] text-[#3b2614] border border-[#5c3d22] rounded-md px-1.5 py-0.5 leading-snug"
                            >
                              <Star className="w-3 h-3 fill-[#3b2614] shrink-0 mt-0.5" />
                              <span className="line-clamp-1 hidden sm:inline">
                                {chip.label}
                              </span>
                            </div>
                          );
                        }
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
                        if (chip.kind === 'reminder') {
                          return (
                            <div
                              key={chip.key}
                              className={`flex items-start gap-1 text-[11px] font-bold bg-[#e6f3d8] text-[#2f5414] border border-[#6ca346] rounded-md px-1.5 py-0.5 leading-snug ${doneClass}`}
                            >
                              <Bell className="w-3 h-3 shrink-0 mt-0.5" />
                              <span className="line-clamp-1 hidden sm:inline">
                                {chip.label}
                              </span>
                            </div>
                          );
                        }
                        if (chip.kind === 'crop') {
                          return (
                            <div
                              key={chip.key}
                              className="flex items-start gap-1 text-[11px] font-bold bg-[#eef7e4] text-[#2f5414] border border-[#9fc478] rounded-md px-1.5 py-0.5 leading-snug"
                            >
                              <Sprout className="w-3 h-3 shrink-0 mt-0.5" />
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
                              className={`flex items-start gap-1 text-[11px] font-bold bg-[#fef2cf] text-[#854d0e] border border-[#e5be63] rounded-md px-1.5 py-0.5 leading-snug ${doneClass}`}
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
                              className={`flex items-start gap-1 text-[11px] font-bold bg-[#fce7f3] text-[#9d174d] border border-[#f4b6d2] rounded-md px-1.5 py-0.5 leading-snug ${doneClass}`}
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
                            className={`flex items-start gap-1 text-[11px] font-semibold bg-[#e8f1fb] text-[#214b7a] border border-[#b4cde8] rounded-md px-1.5 py-0.5 leading-snug ${doneClass}`}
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
                          +{overflowCount} รายการ (คลิกดู)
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
          <div className="bg-[#efe2ca] border-b-2 border-[#5c3d22] px-5 py-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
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
            </div>

            <button
              type="button"
              onClick={() =>
                updateCurrentDate({
                  year: selectedYear === 'ALL' ? currentDate.year : selectedYear,
                  season,
                  day: selectedDay,
                })
              }
              className={`w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border-2 transition-colors cursor-pointer ${
                isViewingCurrentDay
                  ? 'bg-[#4e8d32] border-[#2f5414] text-white'
                  : 'bg-[#fffaf0] border-[#5c3d22] text-[#3b2614] hover:bg-[#f5c451]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>
                {isViewingCurrentDay
                  ? 'นี่คือวันปัจจุบันในเกมของคุณ'
                  : 'ตั้งเป็นวันปัจจุบันในเกม'}
              </span>
            </button>
          </div>

          <div className="p-5 space-y-5 max-h-[68vh] overflow-y-auto">
            {/* Player Birthday Card */}
            {isPlayerBirthdaySelected && (
              <div className="rounded-xl bg-[#fef2cf] border-2 border-[#d49b27] p-3.5 space-y-1.5">
                <div className="font-bold text-sm text-[#854d0e] flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-[#f5c451] text-[#8f4f05]" />
                  <span>สุขสันต์วันเกิดตัวละครของคุณ!</span>
                </div>
                <p className="text-xs text-[#5c3d22] leading-relaxed">
                  หากยังไม่แต่งงานและมีสาวๆ หัวใจสูง เธอจะแวะมาหน้าบ้านตอนเช้าเพื่อมอบของขวัญพิเศษให้คุณ!
                </p>
              </div>
            )}

            {/* Personal Day Notes */}
            <div className="space-y-2 rounded-xl bg-[#f5ecdc] border-2 border-[#d5bc96] p-3.5">
              <div className="text-xs font-bold text-[#4c2e16] flex items-center gap-1.5">
                <StickyNote className="w-3.5 h-3.5 text-[#8f4f05]" />
                <span>
                  โน้ตชาวไร่ประจำวัน (ปีที่{' '}
                  {selectedYear === 'ALL' ? currentDate.year : selectedYear})
                </span>
              </div>

              {selectedNotes.length > 0 && (
                <ul className="space-y-1.5">
                  {selectedNotes.map((note, idx) => (
                    <li
                      key={idx}
                      className="flex items-start justify-between gap-2 bg-white rounded-lg px-2.5 py-1.5 border border-[#e3d2b6] text-xs text-[#3b2614]"
                    >
                      <span className="leading-snug">{note}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(idx)}
                        className="text-[#9b2c4e] hover:opacity-75 shrink-0 cursor-pointer"
                        title="ลบโน้ต"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleAddNote} className="flex gap-1.5 pt-1">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="จดกันลืม เช่น วัวคลอด, ซื้อยาสัตว์..."
                  className="flex-1 min-w-0 rounded-lg border border-[#bfa27a] bg-white px-2.5 py-1.5 text-xs text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 rounded-lg bg-[#7b4f2b] text-white text-xs font-bold hover:bg-[#5c3d22] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>จด</span>
                </button>
              </form>
            </div>

            {/* Last Day to Plant Crops Today */}
            {selectedCropDeadlines.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#2f5414] flex items-center gap-1.5 uppercase tracking-wide">
                  <Sprout className="w-4 h-4" />
                  <span>
                    วันสุดท้ายปลูกผักทันเก็บ ({selectedCropDeadlines.length})
                  </span>
                </div>
                {selectedCropDeadlines.map((crop) => (
                  <div
                    key={crop.itemId}
                    className="rounded-xl bg-[#e6f3d8] border-2 border-[#6ca346] p-3 space-y-1 text-xs"
                  >
                    <div className="font-bold text-[#254210]">
                      {crop.nameTh} ({crop.nameEn})
                    </div>
                    <div className="text-[#3f6b21]">
                      ใช้เวลาโต {crop.growthDays} วัน
                      {crop.regrowDays
                        ? ` (เก็บซ้ำทุก ${crop.regrowDays} วัน)`
                        : ''}
                      {crop.sellPrice !== null ? ` • ขายได้ ${crop.sellPrice}G` : ''}
                    </div>
                    <div className="text-[11px] font-semibold text-[#2f5414]">
                      หากหว่านเมล็ดหลังวันนี้ พืชจะตายก่อนโตตอนเปลี่ยนฤดู!
                    </div>
                  </div>
                ))}
              </div>
            )}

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

            {/* Fixed-Date Festivals, Reminders & Doorstep Events Today */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#854d0e] flex items-center gap-1.5 uppercase tracking-wide">
                <Trophy className="w-4 h-4" />
                <span>
                  เทศกาล / อีเวนต์ระบุวัน ({selectedFixedEvents.length})
                </span>
              </div>

              {selectedFixedEvents.length === 0 ? (
                <div className="text-xs text-[#8b6b49] bg-[#f5ecdc] rounded-xl p-3 border border-[#e3d2b6]">
                  ไม่มีเทศกาลหรืออีเวนต์ฟิกซ์วันในวันนี้
                </div>
              ) : (
                selectedFixedEvents.map(renderInspectorEventCard)
              )}
            </div>

            {/* Multi-day / Triggerable Window Events Today */}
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
        <section className="almanac-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-base sm:text-lg text-[#3b2614] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#8f4f05]" />
                <span>
                  สรุปอีเวนต์ที่เกิดได้หลายวันใน{formatThaiSeason(season)} ({seasonHighlights.length} รายการ)
                </span>
              </h3>
              <p className="text-xs text-[#765638] mt-0.5">
                รายละเอียดเงื่อนไข สถานที่ และขั้นตอนการทำแบบครบถ้วน พร้อมติ๊ก Checklist ได้ทันที
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/games/${gameSlug}/quests`}
                className="text-xs font-bold text-[#4e8d32] hover:underline inline-flex items-center gap-1"
              >
                <span>ดูทั้งหมด & ติ๊ก Checklist</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setIsHighlightsCollapsed((v) => !v)}
                className="almanac-btn-cream inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold cursor-pointer"
              >
                {isHighlightsCollapsed ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>ขยาย</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>พับเก็บ</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {!isHighlightsCollapsed && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {seasonHighlights.map((item) => {
              const typeInfo = QUEST_TYPE_LABELS[item.type];
              const isDone = Boolean(completedIds[item.questId]);
              const isExpanded = Boolean(expandedHighlightIds[item.questId]);
              const condList = splitConditionItems(item.conditions ?? '');

              return (
                <div
                  key={item.questId}
                  className={`rounded-2xl border-2 p-4 space-y-3 transition-all ${
                    isDone
                      ? 'bg-[#eef7e4] border-[#6ca346]'
                      : 'bg-[#f5ecdc] border-[#cfb289]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeInfo.badge}`}
                        >
                          {typeInfo.label}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#cfb289] text-[#5c3d22]">
                          {item.yearBadge}
                        </span>
                        {item.missable && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fbe1e1] text-[#8e1b1b] border border-[#e09393]">
                            <AlertCircle className="w-2.5 h-2.5" /> พลาดแล้วพลาดเลย
                          </span>
                        )}
                      </div>
                      <h4
                        className={`font-bold text-base ${
                          isDone ? 'line-through text-[#5a7048]' : 'text-[#3b2614]'
                        }`}
                      >
                        {item.titleTh}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCompleted(item.questId)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-[#bfa27a] hover:border-[#4e8d32] text-[#2f5414] shrink-0 cursor-pointer"
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 fill-[#4e8d32] text-white" />
                          <span>ผ่านแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5 text-[#8b6b49]" />
                          <span>ติ๊กผ่าน</span>
                        </>
                      )}
                    </button>
                  </div>

                  {item.description && (
                    <p className="text-xs text-[#4a311b] leading-relaxed">
                      {item.description}
                    </p>
                  )}

                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-[#854d0e] flex items-start gap-1.5">
                      <CalendarIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>ช่วงเวลา: {item.dayLabel}</span>
                    </div>
                    {item.location && (
                      <div className="font-semibold text-[#2f5414] flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>สถานที่: {item.location}</span>
                      </div>
                    )}
                  </div>

                  {condList.length > 0 && (
                    <div className="rounded-xl bg-white/80 border border-[#dfd0b6] p-3 text-xs text-[#5c3d22]">
                      <div className="font-bold text-[#4c2e16] mb-1">เงื่อนไข:</div>
                      <ul className="list-disc pl-4 space-y-1">
                        {condList.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="rounded-xl bg-[#fef4d8] border border-[#e2c275] p-2.5 text-xs text-[#854d0e] flex items-start gap-1.5">
                    <Gift className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>รางวัล:</strong> {item.reward}
                    </span>
                  </div>

                  {item.steps && item.steps.length > 0 && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedHighlightIds((prev) => ({
                            ...prev,
                            [item.questId]: !prev[item.questId],
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#4e8d32] hover:underline cursor-pointer"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-4 h-4" />
                            <span>ซ่อนขั้นตอนการทำ</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" />
                            <span>ดูขั้นตอนการทำแบบละเอียด ({item.steps.length} ขั้นตอน)</span>
                          </>
                        )}
                      </button>

                      {isExpanded && (
                        <ol className="mt-2 list-decimal list-inside space-y-1.5 rounded-xl bg-white border border-[#dfd0b6] p-3 text-xs text-[#4a311b]">
                          {item.steps.map((step, i) => (
                            <li key={i} className="leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}
        </section>
      )}
    </div>
  );
}
