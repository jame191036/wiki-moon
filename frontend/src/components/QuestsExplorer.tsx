'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Gift,
  ListChecks,
  MapPin,
  Search,
} from 'lucide-react';
import type { Quest, QuestType, Season } from '@/types/wiki';
import {
  QUEST_TYPE_LABELS,
  SEASON_LABELS,
  splitConditionItems,
} from '@/lib/labels';
import { SeasonIcon } from '@/components/WikiIcons';

interface QuestsExplorerProps {
  gameSlug: string;
  quests: Quest[];
  initialQuery?: string;
}

export function QuestsExplorer({
  gameSlug,
  quests,
  initialQuery = '',
}: QuestsExplorerProps) {
  const [search, setSearch] = useState(initialQuery);
  const [type, setType] = useState<QuestType | 'ALL'>('ALL');
  const [season, setSeason] = useState<Season | 'ALL_FILTER'>('ALL_FILTER');
  const [onlyMissable, setOnlyMissable] = useState(false);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});

  const storageKey = `wiki-moon-checklist-${gameSlug}`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setCompletedIds(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  function toggleCompleted(id: string) {
    setCompletedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  const completedCount = useMemo(
    () => quests.filter((q) => completedIds[q.id]).length,
    [quests, completedIds],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quests.filter((item) => {
      if (type !== 'ALL' && item.type !== type) return false;
      if (season !== 'ALL_FILTER' && item.season !== season) return false;
      if (onlyMissable && !item.missable) return false;
      if (!q) return true;
      return (
        item.titleTh.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.conditions.toLowerCase().includes(q) ||
        item.reward.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [quests, search, type, season, onlyMissable]);

  const progressPct =
    quests.length > 0 ? Math.round((completedCount / quests.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Almanac Checklist Ledger */}
      <div className="almanac-card p-5 bg-[#e6f3d8]/70 border-[#4e8d32]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#4e8d32] text-white border-2 border-[#2f5414] flex items-center justify-center shrink-0">
              <ListChecks className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#2f5414]">
                สมุดติ๊ก Checklist ความคืบหน้าส่วนตัว (บันทึกอัตโนมัติในเบราว์เซอร์)
              </div>
              <div className="text-xs text-[#446b24]">
                ติ๊กช่องด้านหน้าเพื่อจดจำว่าเก็บ Power Berry, รูปถ่าย หรือผ่านอีเวนต์ไหนไปแล้วบ้าง
              </div>
            </div>
          </div>
          <div className="text-sm font-bold text-[#2f5414] bg-[#fffaf0] border-2 border-[#4e8d32] px-3 py-1 rounded-xl">
            {completedCount} / {quests.length} ({progressPct}%)
          </div>
        </div>
        <div className="w-full h-3 bg-[#fffaf0] border-2 border-[#4e8d32] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#4e8d32] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="almanac-card p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาเควสต์ เทศกาล Power Berry อัลบั้มรูป..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as QuestType | 'ALL')}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-[#bfa27a] text-sm bg-white text-[#3b2614] font-medium"
            >
              <option value="ALL">ทุกประเภท ({quests.length})</option>
              {(Object.keys(QUEST_TYPE_LABELS) as QuestType[]).map((t) => (
                <option key={t} value={t}>
                  {QUEST_TYPE_LABELS[t].label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as Season | 'ALL_FILTER')}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-[#bfa27a] text-sm bg-white text-[#3b2614] font-medium"
            >
              <option value="ALL_FILTER">ทุกฤดู</option>
              {(Object.keys(SEASON_LABELS) as Season[]).map((s) => (
                <option key={s} value={s}>
                  {SEASON_LABELS[s].th}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2 flex items-center">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#9b2c4e] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyMissable}
                onChange={(e) => setOnlyMissable(e.target.checked)}
                className="rounded border-[#bfa27a] accent-[#9b2c4e]"
              />
              <span>เฉพาะที่พลาดได้</span>
            </label>
          </div>
        </div>
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {filtered.map((quest) => {
          const done = Boolean(completedIds[quest.id]);
          const typeInfo = QUEST_TYPE_LABELS[quest.type];
          const seasonInfo = SEASON_LABELS[quest.season];

          return (
            <div
              key={quest.id}
              className={`rounded-2xl border-2 p-5 transition-all ${
                done
                  ? 'border-[#4e8d32] bg-[#eef7e4] shadow-[3px_3px_0px_#9fc478]'
                  : 'almanac-card'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleCompleted(quest.id)}
                  className="mt-0.5 text-[#4e8d32] hover:scale-110 transition-transform cursor-pointer shrink-0"
                  title={done ? 'ติ๊กออก' : 'ติ๊กทำสำเร็จแล้ว'}
                >
                  {done ? (
                    <CheckCircle2 className="w-6 h-6 fill-[#4e8d32] text-white" />
                  ) : (
                    <Circle className="w-6 h-6 text-[#bfa27a]" />
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3
                        className={`text-lg font-bold ${
                          done ? 'line-through text-[#6b7f5a]' : 'text-[#3b2614]'
                        }`}
                      >
                        {quest.titleTh}
                      </h3>
                      <div className="text-xs text-[#765638]">{quest.titleEn}</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${typeInfo.badge}`}
                      >
                        {typeInfo.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${seasonInfo.badge}`}
                      >
                        <SeasonIcon season={quest.season} className="w-3 h-3" />
                        {quest.day ? quest.day : seasonInfo.th}
                      </span>
                      {quest.missable && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#fbe1e1] text-[#8e1b1b] border border-[#e09393]">
                          <AlertCircle className="w-3 h-3" /> พลาดแล้วพลาดเลย
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-[#4a311b]">{quest.description}</p>

                  {quest.imageUrl && (
                    <div className="rounded-xl overflow-hidden border-2 border-[#bfa27a] bg-[#f5ecdc] max-w-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={quest.imageUrl}
                        alt={quest.titleTh}
                        className="w-full h-44 object-cover"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-[#f5ecdc] border border-[#d5bc96] p-3">
                      <div className="font-bold text-[#4c2e16] mb-1">เงื่อนไข:</div>
                      <ul className="list-disc pl-4 space-y-1 text-[#5c3d22] leading-relaxed">
                        {splitConditionItems(quest.conditions).map((cond, idx) => (
                          <li key={idx}>{cond}</li>
                        ))}
                      </ul>
                      {quest.location && (
                        <div className="mt-2 flex items-center gap-1 text-[#2f5414] font-bold">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{quest.location}</span>
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl bg-[#fef4d8] border border-[#e2c275] p-3">
                      <div className="font-bold text-[#854d0e] flex items-center gap-1 mb-1">
                        <Gift className="w-3.5 h-3.5" /> ของรางวัล / ผลลัพธ์:
                      </div>
                      <div className="text-[#5c3d22] leading-relaxed">
                        {quest.reward}
                      </div>
                    </div>
                  </div>

                  {quest.steps && quest.steps.length > 0 && (
                    <div className="pt-1">
                      <div className="text-xs font-bold text-[#4c2e16] mb-1.5">
                        ขั้นตอนการทำ:
                      </div>
                      <ol className="list-decimal list-inside space-y-1 text-xs text-[#5c3d22]">
                        {quest.steps.map((step, i) => (
                          <li key={i} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
