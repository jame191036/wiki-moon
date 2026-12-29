'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Cake,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  FastForward,
  Sprout,
  Star,
  Trophy,
} from 'lucide-react';
import type { CalendarSeason, GameCalendarResponse } from '@/types/wiki';
import { formatThaiSeason } from '@/lib/labels';
import { SeasonIcon } from '@/components/WikiIcons';

export interface CurrentGameDate {
  year: 1 | 2 | 3;
  season: CalendarSeason;
  day: number;
}

interface UpcomingAlert {
  id: string;
  daysAway: number;
  year: 1 | 2 | 3;
  season: CalendarSeason;
  day: number;
  kind: 'birthday' | 'player-birthday' | 'reminder' | 'event' | 'crop';
  title: string;
  detail: string;
}

const SEASON_ORDER: CalendarSeason[] = ['SPRING', 'SUMMER', 'FALL', 'WINTER'];
const DAYS_LIST = Array.from({ length: 30 }, (_, i) => i + 1);

export function advanceGameDate(
  date: CurrentGameDate,
  offsetDays: number,
): CurrentGameDate {
  const seasonIdx = SEASON_ORDER.indexOf(date.season);
  const totalIndex =
    (date.year - 1) * 120 + seasonIdx * 30 + (date.day - 1) + offsetDays;
  const clamped = Math.max(0, Math.min(359, totalIndex));
  const nextYear = (Math.floor(clamped / 120) + 1) as 1 | 2 | 3;
  const remAfterYear = clamped % 120;
  const nextSeason = SEASON_ORDER[Math.floor(remAfterYear / 30)];
  const nextDay = (remAfterYear % 30) + 1;
  return { year: nextYear, season: nextSeason, day: nextDay };
}

interface CalendarCompanionBarProps {
  gameSlug: string;
  calendar: GameCalendarResponse;
  currentDate: CurrentGameDate;
  playerBirthdaySeason: CalendarSeason | null;
  completedIds: Record<string, boolean>;
  onSetCurrentDate: (date: CurrentGameDate) => void;
  onStepDay: (delta: number) => void;
  onJumpToDate: (date: CurrentGameDate) => void;
  onChangePlayerBirthday: (season: CalendarSeason | null) => void;
}

export function CalendarCompanionBar({
  gameSlug,
  calendar,
  currentDate,
  playerBirthdaySeason,
  completedIds,
  onSetCurrentDate,
  onStepDay,
  onJumpToDate,
  onChangePlayerBirthday,
}: CalendarCompanionBarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const collapseStorageKey = `wiki-moon-companion-collapsed-${gameSlug}`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(collapseStorageKey);
      if (saved === 'true') setIsCollapsed(true);
    } catch {
      // ignore
    }
  }, [collapseStorageKey]);

  function toggleCollapse() {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(collapseStorageKey, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  const upcomingAlerts = useMemo<UpcomingAlert[]>(() => {
    const alerts: UpcomingAlert[] = [];
    let prevKey = `${currentDate.year}-${currentDate.season}-${currentDate.day}`;

    for (let offset = 1; offset <= 5; offset += 1) {
      const target = advanceGameDate(currentDate, offset);
      const targetKey = `${target.year}-${target.season}-${target.day}`;
      if (targetKey === prevKey) {
        break;
      }
      prevKey = targetKey;

      if (
        playerBirthdaySeason &&
        target.season === playerBirthdaySeason &&
        target.day === 25
      ) {
        alerts.push({
          id: `pbday-${offset}`,
          daysAway: offset,
          ...target,
          kind: 'player-birthday',
          title: 'วันเกิดตัวละครของคุณ! (วันที่ 25)',
          detail: 'สาวๆ หัวใจสูงจะมาให้ของขวัญหน้าบ้านตอนเช้า',
        });
      }

      for (const b of calendar.birthdays) {
        if (b.season === target.season && b.day === target.day) {
          alerts.push({
            id: `bday-${b.npcId}-${offset}`,
            daysAway: offset,
            ...target,
            kind: 'birthday',
            title: `วันเกิด ${b.nameTh} (${b.nameEn})`,
            detail:
              b.lovedGifts.length > 0
                ? `เตรียมของขวัญ: ${b.lovedGifts.slice(0, 2).join(', ')}`
                : b.location,
          });
        }
      }

      for (const ev of calendar.events) {
        if (
          ev.scope === 'FIXED' &&
          ev.season === target.season &&
          ev.day === target.day &&
          ev.years.includes(target.year) &&
          !completedIds[ev.questId]
        ) {
          alerts.push({
            id: `ev-${ev.questId}-${offset}`,
            daysAway: offset,
            ...target,
            kind: ev.isReminder ? 'reminder' : 'event',
            title: ev.slotNote
              ? ev.slotNote
              : ev.titleTh.replace(/\s*\([^)]*\)/g, ''),
            detail: ev.reward,
          });
        }
      }

      const cropsOnDay = calendar.cropDeadlines.filter(
        (c) => c.season === target.season && c.lastPlantDay === target.day,
      );
      if (cropsOnDay.length > 0) {
        alerts.push({
          id: `crop-${target.season}-${target.day}-${offset}`,
          daysAway: offset,
          ...target,
          kind: 'crop',
          title: `วันสุดท้ายปลูก: ${cropsOnDay.map((c) => c.nameTh).join(', ')}`,
          detail: 'ปลูกช้ากว่าวันนี้ผักจะโตไม่ทันก่อนเปลี่ยนฤดู',
        });
      }
    }

    return alerts.slice(0, 6);
  }, [calendar, currentDate, playerBirthdaySeason, completedIds]);

  return (
    <div className="almanac-card-deep p-4 sm:p-5 bg-[#fffaf0] space-y-4">
      {/* Top Row: Quick Date Picker + Step Buttons + Collapse Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#4e8d32] border-2 border-[#2f5414] text-white flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="text-[11px] font-bold text-[#765638] uppercase tracking-wider hidden xl:block mr-1">
              วันนี้ในเกม:
            </div>

            {/* Direct Year / Season / Day Selectors */}
            <div className="inline-flex flex-wrap items-center gap-1.5 bg-[#f5ecdc] border-2 border-[#cfb289] rounded-xl p-1">
              <select
                aria-label="เลือกปีปัจจุบันในเกม"
                value={currentDate.year}
                onChange={(e) =>
                  onSetCurrentDate({
                    ...currentDate,
                    year: Number(e.target.value) as 1 | 2 | 3,
                  })
                }
                className="text-xs sm:text-sm font-bold bg-white border border-[#bfa27a] rounded-lg px-2 py-1 text-[#3b2614] focus:outline-none focus:border-[#5c3d22] cursor-pointer"
              >
                <option value={1}>ปีที่ 1</option>
                <option value={2}>ปีที่ 2</option>
                <option value={3}>ปีที่ 3</option>
              </select>

              <div className="inline-flex items-center gap-1 bg-white border border-[#bfa27a] rounded-lg px-2 py-1">
                <SeasonIcon
                  season={currentDate.season}
                  className="w-3.5 h-3.5 text-[#4e8d32] shrink-0"
                />
                <select
                  aria-label="เลือกฤดูปัจจุบันในเกม"
                  value={currentDate.season}
                  onChange={(e) =>
                    onSetCurrentDate({
                      ...currentDate,
                      season: e.target.value as CalendarSeason,
                    })
                  }
                  className="text-xs sm:text-sm font-bold bg-transparent text-[#3b2614] focus:outline-none cursor-pointer"
                >
                  <option value="SPRING">ฤดูใบไม้ผลิ</option>
                  <option value="SUMMER">ฤดูร้อน</option>
                  <option value="FALL">ฤดูใบไม้ร่วง</option>
                  <option value="WINTER">ฤดูหนาว</option>
                </select>
              </div>

              <select
                aria-label="เลือกวันที่ปัจจุบันในเกม"
                value={currentDate.day}
                onChange={(e) =>
                  onSetCurrentDate({
                    ...currentDate,
                    day: Number(e.target.value),
                  })
                }
                className="text-xs sm:text-sm font-bold bg-white border border-[#bfa27a] rounded-lg px-2 py-1 text-[#3b2614] focus:outline-none focus:border-[#5c3d22] cursor-pointer"
              >
                {DAYS_LIST.map((d) => (
                  <option key={d} value={d}>
                    วันที่ {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Step -1 / +1 Day & Go To Today */}
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onStepDay(-1)}
                className="almanac-btn-cream p-1.5 rounded-xl cursor-pointer"
                title="ย้อนกลับ 1 วัน"
                aria-label="ย้อนกลับ 1 วัน"
              >
                <ChevronLeft className="w-4 h-4 text-[#5c3d22]" />
              </button>
              <button
                type="button"
                onClick={() => onStepDay(1)}
                className="almanac-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                title="เลื่อนวันในเกมไปข้างหน้า 1 วัน"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>+1 วัน</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToDate(currentDate)}
                className="almanac-btn-cream px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer hidden sm:inline-flex"
              >
                ไปที่วันนี้
              </button>
            </div>
          </div>
        </div>

        {/* Right Controls: Player Birthday + Alert Count Pill (when collapsed) + Collapse Button */}
        <div className="flex flex-wrap items-center gap-2">
          {!isCollapsed && (
            <div className="flex items-center gap-2 bg-[#f5ecdc] border-2 border-[#cfb289] rounded-xl px-3 py-1.5">
              <Star className="w-4 h-4 fill-[#f5c451] text-[#8f4f05] shrink-0" />
              <label
                htmlFor="player-birthday-select"
                className="text-xs font-bold text-[#4c2e16] whitespace-nowrap"
              >
                วันเกิดฉัน (25):
              </label>
              <select
                id="player-birthday-select"
                value={playerBirthdaySeason ?? ''}
                onChange={(e) =>
                  onChangePlayerBirthday(
                    e.target.value ? (e.target.value as CalendarSeason) : null,
                  )
                }
                className="text-xs font-bold bg-white border border-[#bfa27a] rounded-lg px-2 py-1 text-[#3b2614] focus:outline-none focus:border-[#5c3d22] cursor-pointer"
              >
                <option value="">ไม่ได้ตั้งค่า</option>
                <option value="SPRING">ใบไม้ผลิ (25)</option>
                <option value="SUMMER">ฤดูร้อน (25)</option>
                <option value="FALL">ใบไม้ร่วง (25)</option>
                <option value="WINTER">ฤดูหนาว (25)</option>
              </select>
            </div>
          )}

          {isCollapsed && (
            <button
              type="button"
              onClick={toggleCollapse}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fef2cf] border-2 border-[#e5be63] text-[#854d0e] text-xs font-bold cursor-pointer hover:bg-[#fde9b3]"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>แจ้งเตือน 5 วัน ({upcomingAlerts.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleCollapse}
            className="almanac-btn-cream inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
            title={isCollapsed ? 'ขยายการ์ดแจ้งเตือน' : 'พับเก็บการ์ดเพื่อประหยัดพื้นที่'}
          >
            {isCollapsed ? (
              <>
                <ChevronDown className="w-4 h-4 text-[#5c3d22]" />
                <span>ขยาย</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-4 h-4 text-[#5c3d22]" />
                <span>พับเก็บ</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Body: Upcoming 5-Day Alerts Strip */}
      {!isCollapsed && (
        <div className="pt-3 border-t-2 border-dashed border-[#e3d2b6]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="text-xs font-bold text-[#4c2e16] flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-[#8f4f05]" />
              <span>
                แจ้งเตือนล่วงหน้า 5 วันถัดไป (จากวันที่ {currentDate.day}{' '}
                {formatThaiSeason(currentDate.season)} ปีที่ {currentDate.year})
              </span>
            </div>
            <span className="text-[11px] text-[#765638]">
              คลิกการ์ดเพื่อกระโดดไปดูรายละเอียดวันนั้น
            </span>
          </div>

          {upcomingAlerts.length === 0 ? (
            <div className="text-xs text-[#765638] bg-[#f5ecdc] rounded-xl px-3.5 py-2.5 border border-[#e3d2b6]">
              ช่วง 5 วันข้างหน้ายังไม่มีวันเกิด เทศกาล หรือวันสมัครแข่ง — ลุยทำฟาร์มและเก็บของป่าได้เลย!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {upcomingAlerts.map((alert) => {
                const styleMap = {
                  birthday: 'bg-[#fde7ee]/80 border-[#e39ab2] text-[#9b2c4e]',
                  'player-birthday':
                    'bg-[#fef2cf] border-[#d49b27] text-[#854d0e]',
                  reminder: 'bg-[#e6f3d8] border-[#6ca346] text-[#2f5414]',
                  event: 'bg-[#fef4d8] border-[#e2c275] text-[#854d0e]',
                  crop: 'bg-[#eef6e8] border-[#9fc478] text-[#2f5414]',
                }[alert.kind];

                return (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() =>
                      onJumpToDate({
                        year: alert.year,
                        season: alert.season,
                        day: alert.day,
                      })
                    }
                    className={`text-left rounded-xl border-2 p-2.5 hover:-translate-y-0.5 transition-all cursor-pointer flex items-start justify-between gap-2 ${styleMap}`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase">
                        <span className="px-1.5 py-0.5 rounded bg-white/80 border border-current/20">
                          {alert.daysAway === 1
                            ? 'พรุ่งนี้!'
                            : `อีก ${alert.daysAway} วัน`}
                        </span>
                        <span>
                          ({alert.day} {formatThaiSeason(alert.season)})
                        </span>
                      </div>
                      <div className="font-bold text-xs text-[#3b2614] flex items-center gap-1 truncate">
                        {alert.kind === 'birthday' && (
                          <Cake className="w-3.5 h-3.5 shrink-0 text-[#9b2c4e]" />
                        )}
                        {alert.kind === 'player-birthday' && (
                          <Star className="w-3.5 h-3.5 shrink-0 fill-[#f5c451] text-[#8f4f05]" />
                        )}
                        {alert.kind === 'reminder' && (
                          <Bell className="w-3.5 h-3.5 shrink-0 text-[#2f5414]" />
                        )}
                        {alert.kind === 'event' && (
                          <Trophy className="w-3.5 h-3.5 shrink-0 text-[#854d0e]" />
                        )}
                        {alert.kind === 'crop' && (
                          <Sprout className="w-3.5 h-3.5 shrink-0 text-[#2f5414]" />
                        )}
                        <span className="truncate">{alert.title}</span>
                      </div>
                      <div className="text-[11px] opacity-90 truncate">
                        {alert.detail}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0 mt-1 opacity-70" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
