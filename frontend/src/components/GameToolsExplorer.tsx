'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  Calculator,
  CheckCircle2,
  Circle,
  Download,
  HardDrive,
  Home,
  RotateCcw,
  Sprout,
  TrendingUp,
  Upload,
} from 'lucide-react';
import type { Item, Season } from '@/types/wiki';
import { SEASON_LABELS } from '@/lib/labels';
import { SeasonIcon } from '@/components/WikiIcons';

type ToolTab = 'evaluator' | 'crops' | 'backup';

interface PartyEvaluatorState {
  married: boolean;
  hasBaby: boolean;
  wifeAffection: number;
  happiness: number;
  dogAffection: number;
  powerBerries: number;
  healthyChickens: number;
  closeVillagers: number;
  totalVillageAffection: number;
  extKitchen: boolean;
  extBathroom: boolean;
  extStairway: boolean;
  extLogTerrace: boolean;
  extBabyBed: boolean;
  extGreenhouse: boolean;
}

const DEFAULT_EVAL_STATE: PartyEvaluatorState = {
  married: false,
  hasBaby: false,
  wifeAffection: 180,
  happiness: 180,
  dogAffection: 150,
  powerBerries: 4,
  healthyChickens: 1,
  closeVillagers: 6,
  totalVillageAffection: 1600,
  extKitchen: true,
  extBathroom: false,
  extStairway: false,
  extLogTerrace: false,
  extBabyBed: false,
  extGreenhouse: false,
};

interface GameToolsExplorerProps {
  gameSlug: string;
  gameTitle: string;
  items: Item[];
}

export function GameToolsExplorer({
  gameSlug,
  gameTitle,
  items,
}: GameToolsExplorerProps) {
  const isHm64 = gameSlug === 'harvest-moon-64';
  const [tab, setTab] = useState<ToolTab>(isHm64 ? 'evaluator' : 'crops');

  // Party Picture Evaluator State (persisted in localStorage)
  const evalStorageKey = `wiki-moon:evaluator:${gameSlug}`;
  const [evalState, setEvalState] =
    useState<PartyEvaluatorState>(DEFAULT_EVAL_STATE);

  // Crop Calculator State
  const [cropSeason, setCropSeason] = useState<Season | 'ALL_FILTER'>('ALL_FILTER');
  const [bags, setBags] = useState(1);
  const [startDay, setStartDay] = useState(1);
  const [greenhouseMode, setGreenhouseMode] = useState(false);

  // Backup State
  const [backupCount, setBackupCount] = useState(0);
  const [backupMsg, setBackupMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(evalStorageKey);
      if (saved) {
        setEvalState({
          ...DEFAULT_EVAL_STATE,
          ...(JSON.parse(saved) as Partial<PartyEvaluatorState>),
        });
      }
    } catch {
      // ignore storage errors
    }
    refreshBackupCount();
  }, [evalStorageKey]);

  function updateEval(patch: Partial<PartyEvaluatorState>) {
    setEvalState((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(evalStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  function refreshBackupCount() {
    try {
      let count = 0;
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.startsWith('wiki-moon') && key !== 'wiki-moon:admin-token') {
          count += 1;
        }
      }
      setBackupCount(count);
    } catch {
      setBackupCount(0);
    }
  }

  // Evaluator criteria calculation
  const evalChecks = useMemo(() => {
    const extCount = [
      evalState.extKitchen,
      evalState.extBathroom,
      evalState.extStairway,
      evalState.extLogTerrace,
      evalState.extBabyBed,
      evalState.extGreenhouse,
    ].filter(Boolean).length;

    return [
      {
        id: 'family',
        label: 'แต่งงานและมีลูกแล้ว (ทันเช้าวันที่ 1 ฤดูร้อน ปีที่ 3)',
        passed: evalState.married && evalState.hasBaby,
        detail:
          evalState.married && evalState.hasBaby
            ? 'ครบแล้ว'
            : !evalState.married
              ? 'ยังไม่ได้แต่งงาน'
              : 'แต่งงานแล้ว แต่ยังไม่มีลูก',
      },
      {
        id: 'extensions',
        label: 'ต่อเติมบ้านครบทั้ง 6 ส่วน (รวมเรือนกระจกและเตียงเด็ก)',
        passed: extCount === 6,
        detail: `ต่อเติมแล้ว ${extCount} / 6 ส่วน`,
      },
      {
        id: 'powerBerries',
        label: 'เก็บ Power Berry อย่างน้อย 6 ลูก (Max Stamina 190+)',
        passed: evalState.powerBerries >= 6,
        detail: `${evalState.powerBerries} / 6 ลูก`,
      },
      {
        id: 'happiness',
        label: 'ค่าความสุข (Happiness) 250 ขึ้นไป',
        passed: evalState.happiness >= 250,
        detail: `${evalState.happiness} / 250`,
      },
      {
        id: 'wife',
        label: 'ความรักภรรยา (Wife Affection) 250 ขึ้นไป',
        passed: evalState.wifeAffection >= 250,
        detail: `${evalState.wifeAffection} / 250`,
      },
      {
        id: 'dog',
        label: 'ความรักสุนัข (Dog Affection) 200 ขึ้นไป',
        passed: evalState.dogAffection >= 200,
        detail: `${evalState.dogAffection} / 200`,
      },
      {
        id: 'chicken',
        label: 'มีไก่ที่แข็งแรงอย่างน้อย 1 ตัวในเล้า',
        passed: evalState.healthyChickens >= 1,
        detail: `${evalState.healthyChickens} ตัว`,
      },
      {
        id: 'villagers',
        label: 'ชาวเมืองนอกครอบครัวสนิทอย่างน้อย 10 คน (Affection 160+)',
        passed: evalState.closeVillagers >= 10,
        detail: `${evalState.closeVillagers} / 10 คน`,
      },
      {
        id: 'totalVillage',
        label: 'คะแนนมิตรภาพรวมทั้งหมู่บ้าน 2,494 ขึ้นไป',
        passed: evalState.totalVillageAffection >= 2494,
        detail: `${evalState.totalVillageAffection.toLocaleString()} / 2,494`,
      },
    ];
  }, [evalState]);

  const passedCount = evalChecks.filter((c) => c.passed).length;
  const evalPct = Math.round((passedCount / evalChecks.length) * 100);
  const allPassed = passedCount === evalChecks.length;

  // Crop Profit Calculations (1 seed bag = 9 tiles)
  const cropRows = useMemo(() => {
    const safeBags = Math.max(1, Math.min(200, bags || 1));
    const safeStart = Math.max(1, Math.min(29, startDay || 1));
    const availableDays = greenhouseMode ? 30 : Math.max(1, 30 - safeStart + 1);

    return items
      .filter(
        (item) =>
          item.category === 'CROP' &&
          item.growthDays !== null &&
          item.growthDays > 0 &&
          item.sellPrice !== null &&
          item.sellPrice > 0,
      )
      .filter((item) => {
        if (greenhouseMode) return true;
        if (cropSeason === 'ALL_FILTER') return true;
        return item.season === cropSeason;
      })
      .map((crop) => {
        const growth = crop.growthDays as number;
        const regrow = crop.regrowDays;
        const seedCostPerBag = crop.buyPrice ?? 0;
        const sellPerUnit = crop.sellPrice ?? 0;

        let harvests = 0;
        let activeDays = growth;

        if (growth < availableDays) {
          if (regrow && regrow > 0) {
            const remainingAfterFirst = availableDays - 1 - growth;
            harvests = 1 + Math.floor(Math.max(0, remainingAfterFirst) / regrow);
            activeDays = growth + (harvests - 1) * regrow;
          } else {
            // Single harvest crop (how many full cycles fit in availableDays)
            harvests = Math.floor((availableDays - 1) / growth);
            if (harvests === 0 && growth <= availableDays) harvests = 1;
            activeDays = harvests * growth;
          }
        } else if (growth === availableDays) {
          harvests = 1;
          activeDays = growth;
        }

        const totalSeedCost =
          regrow && regrow > 0
            ? seedCostPerBag * safeBags
            : seedCostPerBag * safeBags * Math.max(1, harvests);
        const totalRevenue = sellPerUnit * 9 * safeBags * harvests;
        const netProfit = totalRevenue - totalSeedCost;
        const profitPerDay =
          harvests > 0 && activeDays > 0
            ? Math.round(netProfit / activeDays)
            : 0;

        return {
          crop,
          harvests,
          totalSeedCost,
          totalRevenue,
          netProfit,
          profitPerDay,
          canHarvest: harvests > 0,
        };
      })
      .sort((a, b) => b.profitPerDay - a.profitPerDay);
  }, [items, bags, startDay, greenhouseMode, cropSeason]);

  function handleExportBackup() {
    try {
      const data: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.startsWith('wiki-moon') && key !== 'wiki-moon:admin-token') {
          const val = localStorage.getItem(key);
          if (val !== null) data[key] = val;
        }
      }
      const payload = {
        app: 'Wiki Moon',
        exportedAt: new Date().toISOString(),
        version: 1,
        entries: data,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wiki-moon-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMsg({
        type: 'success',
        text: `ส่งออกข้อมูลสำรองสำเร็จ (${Object.keys(data).length} รายการ)`,
      });
    } catch {
      setBackupMsg({ type: 'error', text: 'ไม่สามารถส่งออกไฟล์สำรองได้' });
    }
  }

  async function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        app?: string;
        entries?: Record<string, string>;
      };
      if (!parsed.entries || typeof parsed.entries !== 'object') {
        throw new Error('รูปแบบไฟล์สำรองไม่ถูกต้อง');
      }
      let imported = 0;
      for (const [k, v] of Object.entries(parsed.entries)) {
        if (k.startsWith('wiki-moon') && k !== 'wiki-moon:admin-token' && typeof v === 'string') {
          localStorage.setItem(k, v);
          imported += 1;
        }
      }
      refreshBackupCount();
      const savedEval = localStorage.getItem(evalStorageKey);
      if (savedEval) {
        setEvalState({
          ...DEFAULT_EVAL_STATE,
          ...(JSON.parse(savedEval) as Partial<PartyEvaluatorState>),
        });
      }
      setBackupMsg({
        type: 'success',
        text: `นำเข้าข้อมูลสำเร็จ ${imported} รายการ (รีเฟรชหน้าปฏิทิน/Checklist เพื่อเห็นข้อมูลล่าสุด)`,
      });
    } catch (err) {
      setBackupMsg({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'ไม่สามารถอ่านไฟล์ JSON สำรองได้',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-6">
      {/* Tool Switcher Tabs */}
      <div className="almanac-card p-3 flex flex-wrap gap-2">
        {isHm64 && (
          <button
            type="button"
            onClick={() => setTab('evaluator')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition-all ${
              tab === 'evaluator'
                ? 'bg-[#4e8d32] border-[#2f5414] text-white shadow-[2px_2px_0px_#2f5414]'
                : 'bg-[#f5ecdc] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>คำนวณฉากจบปีที่ 3 (Party Picture)</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab('crops')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition-all ${
            tab === 'crops'
              ? 'bg-[#4e8d32] border-[#2f5414] text-white shadow-[2px_2px_0px_#2f5414]'
              : 'bg-[#f5ecdc] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>วิเคราะห์กำไรพืชผัก ({gameTitle})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('backup')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition-all ${
            tab === 'backup'
              ? 'bg-[#4e8d32] border-[#2f5414] text-white shadow-[2px_2px_0px_#2f5414]'
              : 'bg-[#f5ecdc] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]'
          }`}
        >
          <HardDrive className="w-4 h-4" />
          <span>สำรอง / ย้ายข้อมูล (Export & Import)</span>
        </button>
      </div>

      {/* TAB 1: PARTY PICTURE EVALUATOR */}
      {tab === 'evaluator' && isHm64 && (
        <div className="space-y-5">
          {/* Scoreboard */}
          <div
            className={`almanac-card-deep p-6 space-y-4 ${
              allPassed ? 'bg-[#eef7e4]' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#765638]">
                  ประเมินผลเช้าวันที่ 1 ฤดูร้อน ปีที่ 3
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#3b2614] mt-0.5">
                  {allPassed
                    ? 'ผ่านเงื่อนไข Party Picture ครบ 100%!'
                    : `ผ่านแล้ว ${passedCount} จาก ${evalChecks.length} เงื่อนไข (${evalPct}%)`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => updateEval(DEFAULT_EVAL_STATE)}
                className="almanac-btn-cream px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>รีเซ็ตค่าเริ่มต้น</span>
              </button>
            </div>
            <div className="h-3.5 rounded-full bg-[#efe2ca] border-2 border-[#5c3d22] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  allPassed ? 'bg-[#4e8d32]' : 'bg-[#f5c451]'
                }`}
                style={{ width: `${evalPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Inputs */}
            <div className="lg:col-span-7 almanac-card p-6 space-y-5">
              <h3 className="text-base font-bold text-[#3b2614] flex items-center gap-2">
                <Home className="w-4 h-4 text-[#7b4f2b]" />
                <span>กรอกสถานะฟาร์มของคุณ</span>
              </h3>

              {/* Family & Extensions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#f5ecdc] border-2 border-[#cfb289] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={evalState.married}
                    onChange={(e) => updateEval({ married: e.target.checked })}
                    className="w-4 h-4 accent-[#4e8d32]"
                  />
                  <span className="text-xs font-bold text-[#3b2614]">
                    แต่งงานแล้ว
                  </span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#f5ecdc] border-2 border-[#cfb289] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={evalState.hasBaby}
                    onChange={(e) => updateEval({ hasBaby: e.target.checked })}
                    className="w-4 h-4 accent-[#4e8d32]"
                  />
                  <span className="text-xs font-bold text-[#3b2614]">
                    มีลูกแล้ว (คลอดก่อน 1 ฤดูร้อน ปี 3)
                  </span>
                </label>
              </div>

              <div>
                <div className="text-xs font-bold text-[#5c3d22] mb-2">
                  การต่อเติมบ้านทั้ง 6 ส่วน (House Extensions):
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      ['extKitchen', 'ห้องครัว (Kitchen)'],
                      ['extBathroom', 'ห้องน้ำ (Bathroom)'],
                      ['extStairway', 'บันได (Stairway)'],
                      ['extLogTerrace', 'เฉลียงไม้ (Terrace)'],
                      ['extBabyBed', 'เตียงเด็ก (Baby Bed)'],
                      ['extGreenhouse', 'เรือนกระจก (Greenhouse)'],
                    ] as [keyof PartyEvaluatorState, string][]
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 p-2.5 rounded-xl bg-[#fffaf0] border border-[#cfb289] cursor-pointer text-xs font-semibold text-[#3b2614]"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(evalState[key])}
                        onChange={(e) =>
                          updateEval({ [key]: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#4e8d32]"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Numeric Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <RangeField
                  label="จำนวน Power Berry (เป้าหมาย 6+)"
                  min={0}
                  max={10}
                  value={evalState.powerBerries}
                  onChange={(v) => updateEval({ powerBerries: v })}
                />
                <RangeField
                  label="จำนวนไก่ที่แข็งแรง (เป้าหมาย 1+)"
                  min={0}
                  max={8}
                  value={evalState.healthyChickens}
                  onChange={(v) => updateEval({ healthyChickens: v })}
                />
                <RangeField
                  label="ค่าความสุข Happiness (เป้าหมาย 250+)"
                  min={0}
                  max={255}
                  value={evalState.happiness}
                  onChange={(v) => updateEval({ happiness: v })}
                />
                <RangeField
                  label="ความรักภรรยา Wife (เป้าหมาย 250+)"
                  min={0}
                  max={255}
                  value={evalState.wifeAffection}
                  onChange={(v) => updateEval({ wifeAffection: v })}
                />
                <RangeField
                  label="ความรักสุนัข Dog (เป้าหมาย 200+)"
                  min={0}
                  max={255}
                  value={evalState.dogAffection}
                  onChange={(v) => updateEval({ dogAffection: v })}
                />
                <RangeField
                  label="ชาวเมืองสนิท (เป้าหมาย 10+ คน)"
                  min={0}
                  max={25}
                  value={evalState.closeVillagers}
                  onChange={(v) => updateEval({ closeVillagers: v })}
                />
              </div>

              <RangeField
                label="คะแนนมิตรภาพรวมทั้งเมือง (เป้าหมาย 2,494+)"
                min={0}
                max={4000}
                step={50}
                value={evalState.totalVillageAffection}
                onChange={(v) => updateEval({ totalVillageAffection: v })}
              />
            </div>

            {/* Live Verdict Checklist */}
            <div className="lg:col-span-5 almanac-card p-6 space-y-3.5">
              <h3 className="text-base font-bold text-[#3b2614]">
                สรุปเงื่อนไขที่ผ่าน / ยังขาด
              </h3>
              <div className="space-y-2.5">
                {evalChecks.map((check) => (
                  <div
                    key={check.id}
                    className={`rounded-xl border-2 p-3 flex items-start gap-2.5 ${
                      check.passed
                        ? 'bg-[#e6f3d8]/70 border-[#9fc478]'
                        : 'bg-[#fef4d8]/70 border-[#e5be63]'
                    }`}
                  >
                    {check.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#3f7a25] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#b37409] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#3b2614]">
                        {check.label}
                      </div>
                      <div className="text-[11px] text-[#5c3d22] mt-0.5">
                        สถานะปัจจุบัน: <strong>{check.detail}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CROP PROFIT CALCULATOR */}
      {tab === 'crops' && (
        <div className="space-y-5">
          <div className="almanac-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#3b2614] flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-[#4e8d32]" />
                  <span>คำนวณความคุ้มค่าและกำไรพืชผัก (1 ถุง = 9 ต้น)</span>
                </h2>
                <p className="text-xs text-[#765638] mt-0.5">
                  ดึงราคาซื้อ-ขายและระยะเติบโตจริงจากฐานข้อมูล {gameTitle} มาคำนวณกำไรต่อวันให้อัตโนมัติ
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#e6f3d8] border-2 border-[#4e8d32] text-xs font-bold text-[#2f5414] cursor-pointer">
                <input
                  type="checkbox"
                  checked={greenhouseMode}
                  onChange={(e) => setGreenhouseMode(e.target.checked)}
                  className="w-4 h-4 accent-[#4e8d32]"
                />
                <span>โหมดเรือนกระจก (ปลูกได้ทุกฤดูเต็ม 30 วัน)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#3b2614]">
                  ฤดูกาลที่ต้องการเปรียบเทียบ
                </label>
                <select
                  disabled={greenhouseMode}
                  value={cropSeason}
                  onChange={(e) =>
                    setCropSeason(e.target.value as Season | 'ALL_FILTER')
                  }
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-medium disabled:opacity-50"
                >
                  <option value="ALL_FILTER">ทุกฤดูกาล</option>
                  {(['SPRING', 'SUMMER', 'FALL', 'WINTER'] as Season[]).map(
                    (s) => (
                      <option key={s} value={s}>
                        {SEASON_LABELS[s].th} ({SEASON_LABELS[s].en})
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#3b2614]">
                  จำนวนถุงเมล็ดที่ปลูก (ถุง)
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={bags}
                  onChange={(e) => setBags(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#3b2614]">
                  วันที่เริ่มปลูก (วันที่ 1–29 ของฤดู)
                </label>
                <input
                  type="number"
                  min={1}
                  max={29}
                  disabled={greenhouseMode}
                  value={startDay}
                  onChange={(e) => setStartDay(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-bold disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <div className="almanac-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#efe2ca] text-[#3b2614] border-b-2 border-[#5c3d22] text-xs">
                    <th className="py-3.5 px-4 font-bold">พืชผัก</th>
                    <th className="py-3.5 px-3 font-bold">ฤดู</th>
                    <th className="py-3.5 px-3 font-bold text-center">ระยะโต</th>
                    <th className="py-3.5 px-3 font-bold text-center">รอบเก็บเกี่ยว</th>
                    <th className="py-3.5 px-3 font-bold text-right">ต้นทุนเมล็ด</th>
                    <th className="py-3.5 px-3 font-bold text-right">รายได้รวม</th>
                    <th className="py-3.5 px-3 font-bold text-right">กำไรสุทธิ</th>
                    <th className="py-3.5 px-4 font-bold text-right">กำไร / วัน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3d2b6]">
                  {cropRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-10 text-center text-xs text-[#8b6b49]"
                      >
                        ไม่มีข้อมูลพืชผักที่มีราคาขายในหมวดนี้
                      </td>
                    </tr>
                  ) : (
                    cropRows.map((row, idx) => {
                      const sInfo = SEASON_LABELS[row.crop.season];
                      const isTop = idx === 0 && row.profitPerDay > 0;
                      return (
                        <tr
                          key={row.crop.id}
                          className={
                            isTop
                              ? 'bg-[#e6f3d8]/55'
                              : idx % 2 === 0
                                ? 'bg-[#fffaf0]'
                                : 'bg-[#faf3e4]/75'
                          }
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              {isTop && (
                                <span className="px-2 py-0.5 rounded-full bg-[#4e8d32] text-white text-[10px] font-bold">
                                  คุ้มสุด
                                </span>
                              )}
                              <div>
                                <div className="font-bold text-[#3b2614]">
                                  {row.crop.nameTh}
                                </div>
                                <div className="text-xs text-[#765638]">
                                  {row.crop.nameEn}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${sInfo.badge}`}
                            >
                              <SeasonIcon season={row.crop.season} className="w-3 h-3" />
                              {sInfo.th}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center text-xs text-[#5c3d22]">
                            <div className="font-semibold">
                              {row.crop.growthDays} วัน
                            </div>
                            {row.crop.regrowDays && (
                              <div className="text-[11px] text-[#4e8d32] font-bold">
                                ซ้ำทุก {row.crop.regrowDays} วัน
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono text-xs font-bold text-[#3b2614]">
                            {row.canHarvest ? `${row.harvests} รอบ` : 'โตไม่ทัน'}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono text-xs text-[#765638]">
                            {row.totalSeedCost.toLocaleString()}G
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono text-xs text-[#5c3d22]">
                            {row.totalRevenue.toLocaleString()}G
                          </td>
                          <td
                            className={`py-3.5 px-3 text-right font-mono text-xs font-bold ${
                              row.netProfit >= 0
                                ? 'text-[#2f5414]'
                                : 'text-[#8e1b1b]'
                            }`}
                          >
                            {row.netProfit >= 0 ? '+' : ''}
                            {row.netProfit.toLocaleString()}G
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-sm font-bold text-[#8f4f05]">
                            {row.profitPerDay.toLocaleString()}G/วัน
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
      )}

      {/* TAB 3: EXPORT / IMPORT PROGRESS BACKUP */}
      {tab === 'backup' && (
        <div className="almanac-card p-6 space-y-5 max-w-3xl">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#fef2cf] border-2 border-[#5c3d22] text-[#8f4f05] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#3b2614]">
                สำรองและย้ายข้อมูลความคืบหน้า (Local Backup)
              </h2>
              <p className="text-xs text-[#765638] mt-1 leading-relaxed">
                ส่งออกรายการ Checklist เควสต์, ตำราอาหาร, วันปัจจุบันในปฏิทิน, โน้ตประจำวัน และผลประเมิน Party Picture ออกเป็นไฟล์{' '}
                <code className="px-1 py-0.5 rounded bg-[#efe2ca] text-[#3b2614]">
                  .json
                </code>{' '}
                เพื่อเก็บสำรองหรือนำไปเปิดต่อบนเครื่องอื่นได้ทันที (ไม่รวมรหัสแอดมิน)
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#f5ecdc] border border-[#cfb289] p-4 text-xs text-[#5c3d22]">
            พบข้อมูลความคืบหน้าที่บันทึกอยู่ในเบราว์เซอร์นี้ทั้งหมด:{' '}
            <strong className="text-[#3b2614]">{backupCount} หมวดข้อมูล</strong>
          </div>

          {backupMsg && (
            <div
              className={`rounded-xl border-2 px-4 py-3 flex items-start gap-2 text-xs font-bold ${
                backupMsg.type === 'success'
                  ? 'bg-[#e6f3d8] border-[#9fc478] text-[#2f5414]'
                  : 'bg-[#fbe1e1] border-[#e09393] text-[#8e1b1b]'
              }`}
            >
              {backupMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{backupMsg.text}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="almanac-btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>ส่งออกไฟล์สำรอง (.json)</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="almanac-btn-gold px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>นำเข้าไฟล์สำรอง (.json)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RangeField({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <label className="font-bold text-[#3b2614]">{label}</label>
        <span className="font-mono font-bold text-[#2f5414]">
          {value.toLocaleString()}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#4e8d32] cursor-pointer"
      />
    </div>
  );
}
