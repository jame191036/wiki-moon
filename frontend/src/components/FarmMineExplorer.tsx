'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Axe,
  Calendar,
  CheckCircle2,
  Circle,
  Coins,
  Gem,
  Hammer,
  Home,
  Pickaxe,
  RotateCcw,
  Sparkles,
  Trees,
  Waves,
} from 'lucide-react';

interface FarmMineExplorerProps {
  gameSlug: string;
}

interface HouseExtension {
  id: string;
  order: number;
  nameTh: string;
  nameEn: string;
  gold: number;
  lumber: number;
  prerequisite?: string;
  benefits: string[];
  warning?: string;
}

const HOUSE_EXTENSIONS: HouseExtension[] = [
  {
    id: 'kitchen',
    order: 1,
    nameTh: 'ห้องครัว',
    nameEn: 'Kitchen',
    gold: 5000,
    lumber: 450,
    benefits: [
      'ปลดล็อกสมุดตำราอาหาร (เริ่มเก็บสะสมสูตรอาหารทั้ง 35 เมนูจากชาวเมืองได้)',
      'เป็นเงื่อนไขจำเป็นก่อนแต่งงาน',
    ],
  },
  {
    id: 'bathroom',
    order: 2,
    nameTh: 'ห้องน้ำ',
    nameEn: 'Bathroom',
    gold: 3000,
    lumber: 300,
    benefits: [
      'แช่น้ำฟื้นพลัง Stamina ได้ฟรีไม่จำกัดจำนวนครั้งตลอดวัน',
      'สุดยอดตัวช่วยปั๊ม EXP อุปกรณ์ (จอบ/บัวรดน้ำ/เคียว/ขวาน/ค้อน) เป็นระดับทองอย่างรวดเร็ว!',
    ],
  },
  {
    id: 'stairway',
    order: 3,
    nameTh: 'บันไดขึ้นหลังคา',
    nameEn: 'Stairway',
    gold: 2000,
    lumber: 250,
    benefits: [
      'เดินขึ้นไปชมวิวหมู่บ้านบนหลังคาบ้านได้',
      'เป็นหนึ่งใน 5 ส่วนพื้นฐานที่ต้องสร้างก่อนปลดล็อกเรือนกระจก',
    ],
  },
  {
    id: 'log-terrace',
    order: 4,
    nameTh: 'เฉลียงบ้าน',
    nameEn: 'Log Terrace',
    gold: 7000,
    lumber: 350,
    benefits: [
      'ต่อเติมระเบียงไม้สวยงามด้านหน้าบ้าน',
      'นับเป็นเงื่อนไขสำคัญของรูปถ่ายอัลบั้ม #8/16 และฉากจบ Party Picture ปีที่ 3',
    ],
  },
  {
    id: 'baby-bed',
    order: 5,
    nameTh: 'เตียงเด็ก (ห้องเด็ก)',
    nameEn: 'Baby Bed',
    gold: 1000,
    lumber: 150,
    benefits: [
      'จำเป็นสำหรับการมีลูกหลังแต่งงาน (เพื่อปลดล็อกรูปถ่าย #10/16 และเงื่อนไข Party Picture)',
      'ใช้ไม้และเงินน้อยที่สุดในบรรดา 6 ส่วน แนะนำให้รีบสร้างช่วงเตรียมแต่งงาน',
    ],
  },
  {
    id: 'greenhouse',
    order: 6,
    nameTh: 'เรือนกระจก',
    nameEn: 'Greenhouse',
    gold: 30000,
    lumber: 580,
    prerequisite: 'ต้องต่อเติม 5 ส่วนก่อนหน้าครบทั้งหมดก่อน',
    benefits: [
      'ปลูกพืชได้ทุกฤดูแม้ในฤดูหนาว และเวลาในเรือนกระจกจะหยุดเดิน!',
      'ซื้อเมล็ดสตรอว์เบอร์รี (Strawberry) จากร้านดอกไม้ในฤดูหนาวมาปลูกขายลูกละ 500G ทำเงินได้มหาศาล',
      'เมื่อสร้างครบทั้ง 6 ส่วนจะปลดล็อกรูปถ่ายอัลบั้ม #8/16 (Home Completion)!',
    ],
    warning:
      'พายุไต้ฝุ่นในฤดูร้อนมีโอกาสพัดเรือนกระจกพังได้! ควรดูพยากรณ์อากาศทางทีวีและเซฟเกมก่อนนอนทุกคืน',
  },
];

interface MineItemInfo {
  id: string;
  nameTh: string;
  nameEn: string;
  sellPrice: number | null;
  floorRange: string;
  rarity: 'COMMON' | 'UNCOMMON' | 'RARE' | 'SPECIAL';
  note: string;
  giftTo?: string;
}

const WINTER_MINE_ITEMS: MineItemInfo[] = [
  {
    id: 'coin',
    nameTh: 'เหรียญทอง (10G)',
    nameEn: 'Coin',
    sellPrice: 10,
    floorRange: 'ชั้น 1 – 4',
    rarity: 'COMMON',
    note: 'บวกเงินเข้ากระเป๋าทันทีที่ขุดเจอ ไม่กินช่องเก็บของ',
  },
  {
    id: 'iron-ore',
    nameTh: 'แร่เหล็ก',
    nameEn: 'Iron Ore',
    sellPrice: 100,
    floorRange: 'ชั้น 1 – 4',
    rarity: 'COMMON',
    note: 'แร่พื้นฐานพบได้บ่อยที่สุด ใส่กล่องส่งของขายทำเงินได้เรื่อยๆ',
    giftTo: 'เกรย์ (Gray), ไซบาระ (Saibara)',
  },
  {
    id: 'moonlight-stone',
    nameTh: 'หินแสงจันทร์',
    nameEn: 'Moonlight Stone',
    sellPrice: 500,
    floorRange: 'ชั้น 2 – 4',
    rarity: 'UNCOMMON',
    note: 'อัญมณีสีฟ้าเรืองแสงราคาดีมาก แนะนำเก็บไว้อย่างน้อย 1 ชิ้นไปให้ริค',
    giftTo: 'ริค (Rick)',
  },
  {
    id: 'blue-stone',
    nameTh: 'หินสีน้ำเงิน',
    nameEn: 'Blue Stone (Blue Rock)',
    sellPrice: 700,
    floorRange: 'ชั้น 2 – 4',
    rarity: 'RARE',
    note: 'อัญมณีหายากชั้นลึก ขายได้ชิ้นละ 700G หรือมอบให้ช่างปั้นไซบาระ',
    giftTo: 'ไซบาระ (Saibara)',
  },
  {
    id: 'pontata-root',
    nameTh: 'รากปอนตาตา',
    nameEn: 'Pontata Root',
    sellPrice: 800,
    floorRange: 'ชั้น 3 – 4',
    rarity: 'RARE',
    note: 'รากสมุนไพรหายากราคาสูงถึง 800G (ใช้เป็นของโปรดหมอยา Potion Shop Master)',
    giftTo: 'เจ้าของร้านขายยา (Potion Shop Dealer)',
  },
  {
    id: 'rare-metal',
    nameTh: 'โลหะหายาก',
    nameEn: 'Rare Metal',
    sellPrice: 1000,
    floorRange: 'ชั้น 3 – 4 (ลึกสุด)',
    rarity: 'RARE',
    note: 'ขุมทรัพย์อันดับ 1 ของเหมืองฤดูหนาว! ขายได้ชิ้นละ 1,000G เต็มๆ',
    giftTo: 'ริค (Rick), เกรย์ (Gray)',
  },
  {
    id: 'power-berry-6',
    nameTh: 'พาวเวอร์เบอร์รี #6',
    nameEn: 'Power Berry #6',
    sellPrice: null,
    floorRange: 'ชั้น 3 – 4',
    rarity: 'SPECIAL',
    note: 'สุ่มขุดเจอด้วยจอบในชั้นลึก เพิ่มขีด Max Stamina ถาวรทันที! (เก็บได้ครั้งเดียว)',
  },
  {
    id: 'weather-vane',
    nameTh: 'ใบพัดลมบอกทิศโบราณ',
    nameEn: 'Weather Vane (Kazamidori)',
    sellPrice: null,
    floorRange: 'ชั้น 3 – 4',
    rarity: 'SPECIAL',
    note: 'ไอเทมสำคัญช่องขวา (Key Item) เก็บสะสมและนำไปให้ริคตรวจสอบ/ซ่อมได้',
  },
];

const RARITY_BADGE: Record<MineItemInfo['rarity'], { label: string; cls: string }> = {
  COMMON: { label: 'พบทั่วไป', cls: 'bg-[#efe2ca] text-[#5c3d22] border-[#cfb289]' },
  UNCOMMON: { label: 'หายากปานกลาง', cls: 'bg-[#e3effa] text-[#214b7a] border-[#9dbfe3]' },
  RARE: { label: 'หายากมาก', cls: 'bg-[#fef2cf] text-[#8f4f05] border-[#e5be63]' },
  SPECIAL: { label: 'ไอเทมพิเศษ 1 ครั้ง', cls: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]' },
};

export function FarmMineExplorer({ gameSlug }: FarmMineExplorerProps) {
  const [activeTab, setActiveTab] = useState<'UPGRADES' | 'MINE'>('UPGRADES');
  const [builtIds, setBuiltIds] = useState<Record<string, boolean>>({});
  const [ownedLumber, setOwnedLumber] = useState<number>(120);
  const [ownedGold, setOwnedGold] = useState<number>(4000);
  const [dailyMountainStumps, setDailyMountainStumps] = useState<number>(6);
  const [useDogRaceLumber, setUseDogRaceLumber] = useState<boolean>(false);

  // Mine profit simulator counts
  const [mineCounts, setMineCounts] = useState({
    iron: 6,
    moonlight: 3,
    blue: 2,
    pontata: 1,
    rare: 2,
  });

  const storageKey = `wiki-moon-hm64-upgrades`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setBuiltIds(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore
    }
  }, [storageKey]);

  function toggleBuilt(id: string) {
    setBuiltIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function resetBuilt() {
    setBuiltIds({});
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }

  const upgradeStats = useMemo(() => {
    const totalGold = HOUSE_EXTENSIONS.reduce((s, e) => s + e.gold, 0);
    const totalLumber = HOUSE_EXTENSIONS.reduce((s, e) => s + e.lumber, 0);

    const remainingList = HOUSE_EXTENSIONS.filter((e) => !builtIds[e.id]);
    const builtCount = HOUSE_EXTENSIONS.length - remainingList.length;

    const remGold = remainingList.reduce((s, e) => s + e.gold, 0);
    const remLumber = remainingList.reduce((s, e) => s + e.lumber, 0);

    const bonusLumber = useDogRaceLumber ? 500 : 0;
    const neededGold = Math.max(0, remGold - ownedGold);
    const neededLumber = Math.max(0, remLumber - ownedLumber - bonusLumber);

    const lumberPerDay = Math.max(1, dailyMountainStumps * 6);
    const daysToChop = neededLumber > 0 ? Math.ceil(neededLumber / lumberPerDay) : 0;

    return {
      totalGold,
      totalLumber,
      builtCount,
      remGold,
      remLumber,
      neededGold,
      neededLumber,
      lumberPerDay,
      daysToChop,
    };
  }, [builtIds, ownedGold, ownedLumber, dailyMountainStumps, useDogRaceLumber]);

  const mineTotalProfit = useMemo(() => {
    return (
      mineCounts.iron * 100 +
      mineCounts.moonlight * 500 +
      mineCounts.blue * 700 +
      mineCounts.pontata * 800 +
      mineCounts.rare * 1000
    );
  }, [mineCounts]);

  const mineItemCount =
    mineCounts.iron +
    mineCounts.moonlight +
    mineCounts.blue +
    mineCounts.pontata +
    mineCounts.rare;

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="almanac-card p-2 flex flex-wrap gap-2 bg-[#f5ecdc]">
        <button
          type="button"
          onClick={() => setActiveTab('UPGRADES')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'UPGRADES'
              ? 'bg-[#4e8d32] text-white border-2 border-[#2f5414]'
              : 'bg-[#fffaf0] text-[#5c3d22] border-2 border-[#cfb289] hover:border-[#5c3d22]'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>ต่อเติมบ้าน 6 ส่วน & คำนวณท่อนไม้ ({upgradeStats.builtCount}/6)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('MINE')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'MINE'
              ? 'bg-[#4e8d32] text-white border-2 border-[#2f5414]'
              : 'bg-[#fffaf0] text-[#5c3d22] border-2 border-[#cfb289] hover:border-[#5c3d22]'
          }`}
        >
          <Pickaxe className="w-4 h-4" />
          <span>ขุดเหมืองฤดูหนาว (8–30 หนาว) & บ่อน้ำพุร้อน</span>
        </button>
      </div>

      {/* TAB 1: HOUSE EXTENSIONS + LUMBER & GOLD CALCULATOR */}
      {activeTab === 'UPGRADES' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Checklist of 6 House Extensions */}
          <div className="lg:col-span-7 space-y-4">
            <div className="almanac-card p-4 bg-[#e6f3d8]/75 border-[#4e8d32] flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-[#2f5414]">
                ติ๊กส่วนที่ต่อเติมแล้ว ({upgradeStats.builtCount} / 6 ส่วน) — รวมทั้งหมด 48,000G + 2,080 ท่อนไม้
              </div>
              {upgradeStats.builtCount > 0 && (
                <button
                  type="button"
                  onClick={resetBuilt}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#5c3d22] hover:text-[#9b2c4e]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>รีเซ็ตทั้งหมด</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {HOUSE_EXTENSIONS.map((ext) => {
                const built = Boolean(builtIds[ext.id]);
                return (
                  <div
                    key={ext.id}
                    className={`almanac-card p-4 transition-colors ${
                      built ? 'bg-[#e6f3d8]/70 border-[#4e8d32]' : 'bg-[#fffaf0]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleBuilt(ext.id)}
                        className="mt-0.5 shrink-0"
                        aria-label={`ติ๊กสร้างแล้ว: ${ext.nameTh}`}
                      >
                        {built ? (
                          <CheckCircle2 className="w-5 h-5 text-[#2f5414]" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#8b6b49] hover:text-[#4e8d32]" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3
                              className={`font-bold text-base ${
                                built ? 'text-[#2f5414] line-through' : 'text-[#3b2614]'
                              }`}
                            >
                              {ext.order}. {ext.nameTh} ({ext.nameEn})
                            </h3>
                            {ext.prerequisite && (
                              <div className="text-[11px] font-semibold text-[#8f4f05] mt-0.5">
                                เงื่อนไข: {ext.prerequisite}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fef2cf] text-[#8f4f05] border border-[#e5be63]">
                              <Coins className="w-3.5 h-3.5" />
                              {ext.gold.toLocaleString()}G
                            </span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#efe2ca] text-[#5c3d22] border border-[#cfb289]">
                              <Trees className="w-3.5 h-3.5" />
                              {ext.lumber.toLocaleString()} ท่อน
                            </span>
                          </div>
                        </div>

                        <ul className="list-disc pl-4 space-y-1 text-xs text-[#4c2e16]">
                          {ext.benefits.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>

                        {ext.warning && (
                          <div className="rounded-xl bg-[#fde7ee] border border-[#e8a8bd] px-3 py-2 text-xs text-[#8c1d40] flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{ext.warning}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive Lumber & Gold Planner */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-32">
            <div className="almanac-card-deep p-5 space-y-4">
              <div className="flex items-center gap-2 font-bold text-base text-[#3b2614]">
                <Axe className="w-5 h-5 text-[#4e8d32]" />
                <span>เครื่องคำนวณท่อนไม้ (Lumber) & งบ Gold ที่ยังขาด</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#5c3d22]">ไม้ที่มีในโรงเก็บ (ท่อน)</span>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={ownedLumber}
                    onChange={(e) => setOwnedLumber(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border-2 border-[#cfb289] bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#3b2614] focus:border-[#4e8d32] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#5c3d22]">เงินที่มีตอนนี้ (G)</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={ownedGold}
                    onChange={(e) => setOwnedGold(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border-2 border-[#cfb289] bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#3b2614] focus:border-[#4e8d32] focus:outline-none"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#5c3d22]">
                  <span>สับตอไม้บนภูเขาวันละกี่ตอ? (เกิดใหม่ทุกเช้า 6 ตอ = 36 ท่อน)</span>
                  <span className="text-[#4e8d32]">{dailyMountainStumps} ตอ ({upgradeStats.lumberPerDay} ท่อน/วัน)</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  value={dailyMountainStumps}
                  onChange={(e) => setDailyMountainStumps(Number(e.target.value))}
                  className="w-full accent-[#4e8d32]"
                />
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#f5ecdc] border border-[#d7be98] cursor-pointer text-xs text-[#4c2e16]">
                <input
                  type="checkbox"
                  checked={useDogRaceLumber}
                  onChange={(e) => setUseDogRaceLumber(e.target.checked)}
                  className="mt-0.5 accent-[#4e8d32]"
                />
                <span>
                  นับรวมแลก <strong>ท่อนไม้ 500 ท่อน</strong> จากรางวัลเหรียญในงานแข่งสุนัข (Dog Race — 19 ฤดูหนาว)
                </span>
              </label>

              {/* Result Box */}
              <div className="rounded-2xl bg-[#fef9ec] border-2 border-[#5c3d22] p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl bg-[#fffaf0] border border-[#e3cfa8] p-3">
                    <div className="text-[11px] text-[#765638]">ไม้ที่ยังต้องหาเพิ่ม</div>
                    <div className="text-xl font-bold text-[#3b2614]">
                      {upgradeStats.neededLumber.toLocaleString()}
                      <span className="text-xs font-semibold ml-1">ท่อน</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#fffaf0] border border-[#e3cfa8] p-3">
                    <div className="text-[11px] text-[#765638]">เงินที่ยังต้องหาเพิ่ม</div>
                    <div className="text-xl font-bold text-[#8f4f05]">
                      {upgradeStats.neededGold.toLocaleString()}G
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#e6f3d8] border border-[#4e8d32] p-3 text-xs text-[#2f5414]">
                  {upgradeStats.neededLumber === 0 ? (
                    <strong>ไม้ครบพร้อมสั่งสร้างส่วนที่เหลือทั้งหมดแล้ว!</strong>
                  ) : (
                    <>
                      หากขึ้นภูเขาสับตอไม้วันละ <strong>{dailyMountainStumps} ตอ</strong> ({upgradeStats.lumberPerDay}{' '}
                      ท่อน/วัน) จะเก็บไม้ครบใน{' '}
                      <strong className="text-sm underline">{upgradeStats.daysToChop} วัน</strong>
                      {upgradeStats.daysToChop >= 30 && (
                        <span> (~{(upgradeStats.daysToChop / 30).toFixed(1)} ฤดู)</span>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Pro Tips */}
              <div className="rounded-xl bg-[#f5ecdc] border border-[#d7be98] p-3.5 text-xs text-[#4c2e16] space-y-1.5">
                <div className="font-bold text-[#3b2614] flex items-center gap-1.5">
                  <Hammer className="w-4 h-4 text-[#8f4f05]" />
                  <span>ทริคฟาร์มไม้ให้ครบ 2,080 ท่อนไวที่สุด</span>
                </div>
                <ul className="list-disc pl-4 space-y-1">
                  <li>
                    <strong>ตอไม้บนภูเขาเกิดใหม่ทุกเช้า!</strong> (6 ตอ × 6 ท่อน = 36 ท่อน/วันฟรี)
                  </li>
                  <li>
                    รีบอัปเกรด <strong>ขวานระดับทอง (Gold Axe)</strong> จะสับตอไม้แตกในครั้งเดียว (ขวานธรรมดาต้องสับ 6 ทีเปลือง Stamina มาก)
                  </li>
                  <li>
                    อย่าลืมว่าบ้านช่างไม้ <strong>ปิดวันอังคาร</strong> และต้องสั่งสร้างทีละ 1 ส่วน (ใช้เวลาสร้างไม่กี่วัน)
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WINTER MINE + HOT SPRING COMBO */}
      {activeTab === 'MINE' && (
        <div className="space-y-6">
          {/* Top 3 Mine Essentials */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="almanac-card p-5 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614]">
                <Calendar className="w-4 h-4 text-[#214b7a]" />
                <span>วันเวลาเปิดเหมืองฤดูหนาว</span>
              </div>
              <p className="text-xs text-[#5c3d22] leading-relaxed">
                เปิดเฉพาะวันที่ <strong>8 – 30 ฤดูหนาว (Winter)</strong> ทุกปี เข้าได้เวลา{' '}
                <strong>08:00 – 17:00 น.</strong> โดยคุยกับช่างไม้หน้าทางเข้าข้างถ้ำภูติบนภูเขา —
                ข้อดีคือ <strong>เวลาในเหมืองหยุดเดิน!</strong>
              </p>
            </div>

            <div className="almanac-card p-5 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[#3b2614]">
                <Pickaxe className="w-4 h-4 text-[#8f4f05]" />
                <span>ระบบขุดหลุมลงชั้นลึก (ชั้น 1 → 4)</span>
              </div>
              <p className="text-xs text-[#5c3d22] leading-relaxed">
                ใช้ <strong>จอบ (Hoe)</strong> ขุดดินหาแร่ หากขุดเจอ <strong>หลุมลงชั้นล่าง</strong> ให้เลือกตกลงไปทันที!
                เพราะ <strong>Power Berry #6, Weather Vane, Pontata Root และ Rare Metal (1,000G)</strong>{' '}
                จะอยู่ตั้งแต่ <strong>ชั้น 3–4</strong> ลงไป
              </p>
            </div>

            <div className="almanac-card p-5 space-y-2 bg-[#e3effa]/70 border-[#6da1cf]">
              <div className="flex items-center gap-2 font-bold text-sm text-[#1c4b75]">
                <Waves className="w-4 h-4 text-[#1c4b75]" />
                <span>คอมโบเหมือง + บ่อน้ำพุร้อน (Hot Spring)</span>
              </div>
              <p className="text-xs text-[#3b2614] leading-relaxed">
                ช่วยช่างไม้สร้างบ่อน้ำพุร้อนวันที่ <strong>12–16 หนาว ปีที่ 1</strong> (ได้วันละ 1,000G + รูป #7)
                จากนั้นขุดเหมืองจน Stamina ใกล้หมด → ออกมาแช่บ่อน้ำพุร้อน ~1 ชม. จนเต็ม → กลับเข้าเหมืองขุดต่อได้ทั้งวัน!
              </p>
            </div>
          </div>

          {/* Winter Mine Loot Table + Profit Simulator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 almanac-card overflow-hidden">
              <div className="bg-[#7b4f2b] px-5 py-3.5 border-b-2 border-[#4c2e16] text-[#fff8eb] font-bold text-sm flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2">
                  <Gem className="w-4 h-4 text-[#f5c451]" />
                  <span>ไอเทมและแร่ทั้งหมดในเหมืองฤดูหนาว (8 รายการ)</span>
                </span>
                <Link
                  href={`/games/${gameSlug}/map`}
                  className="text-xs text-[#f5c451] hover:underline"
                >
                  ดูจุดเหมืองบนแผนที่ →
                </Link>
              </div>
              <div className="divide-y divide-[#e6d5b8] bg-[#fffaf0]">
                {WINTER_MINE_ITEMS.map((item) => {
                  const badge = RARITY_BADGE[item.rarity];
                  return (
                    <div key={item.id} className="p-4 hover:bg-[#fef9ec] space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-sm text-[#3b2614]">
                            {item.nameTh}
                          </span>
                          <span className="text-xs text-[#765638] ml-1.5">
                            ({item.nameEn})
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className={`px-2 py-0.5 rounded-full border font-bold text-[10px] ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#f5ecdc] border border-[#cfb289] text-[#5c3d22] font-semibold text-[11px]">
                            {item.floorRange}
                          </span>
                          {item.sellPrice !== null && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#fef2cf] border border-[#e5be63] text-[#8f4f05] font-bold">
                              {item.sellPrice.toLocaleString()}G
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[#5c3d22] leading-relaxed">{item.note}</p>
                      {item.giftTo && (
                        <div className="text-[11px] text-[#2f5414] font-semibold">
                          ของขวัญแนะนำสำหรับ: {item.giftTo}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Winter Mine Run Profit Calculator */}
            <div className="lg:col-span-5 almanac-card-deep p-5 space-y-4 lg:sticky lg:top-32">
              <div className="flex items-center gap-2 font-bold text-base text-[#3b2614]">
                <Sparkles className="w-5 h-5 text-[#8f4f05]" />
                <span>จำลองรายได้จากการขุดเหมือง 1 วัน</span>
              </div>
              <p className="text-xs text-[#5c3d22]">
                ใส่จำนวนแร่ที่ขุดใส่กระเป๋าได้ (หรือเลือกชุดตัวอย่าง) เพื่อดูรายได้ที่ทำได้ในหน้าหนาว:
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMineCounts({ iron: 6, moonlight: 2, blue: 0, pontata: 0, rare: 0 })}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#f5ecdc] border border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]"
                >
                  รอบมือใหม่ (ชั้น 1–2)
                </button>
                <button
                  type="button"
                  onClick={() => setMineCounts({ iron: 4, moonlight: 3, blue: 2, pontata: 1, rare: 2 })}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#f5ecdc] border border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]"
                >
                  รอบลงชั้นลึก (ชั้น 3–4)
                </button>
                <button
                  type="button"
                  onClick={() => setMineCounts({ iron: 2, moonlight: 4, blue: 4, pontata: 2, rare: 4 })}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#e6f3d8] border border-[#4e8d32] text-[#2f5414]"
                >
                  รอบโปร + แช่บ่อน้ำพุร้อน
                </button>
              </div>

              <div className="space-y-2.5">
                {(
                  [
                    { key: 'iron', label: 'แร่เหล็ก (Iron Ore — 100G)', price: 100 },
                    { key: 'moonlight', label: 'หินแสงจันทร์ (Moonlight Stone — 500G)', price: 500 },
                    { key: 'blue', label: 'หินสีน้ำเงิน (Blue Stone — 700G)', price: 700 },
                    { key: 'pontata', label: 'รากปอนตาตา (Pontata Root — 800G)', price: 800 },
                    { key: 'rare', label: 'โลหะหายาก (Rare Metal — 1,000G)', price: 1000 },
                  ] as const
                ).map((row) => (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#fffaf0] border border-[#e3cfa8] px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#3b2614]">{row.label}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={mineCounts[row.key]}
                        onChange={(e) =>
                          setMineCounts((prev) => ({
                            ...prev,
                            [row.key]: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="w-16 rounded-lg border border-[#cfb289] bg-[#f5ecdc] px-2 py-1 text-center font-bold text-[#3b2614]"
                      />
                      <span className="w-16 text-right font-bold text-[#8f4f05]">
                        {(mineCounts[row.key] * row.price).toLocaleString()}G
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#fef2cf] border-2 border-[#d6a229] p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#7c4905]">
                    รายได้รวม ({mineItemCount} ชิ้น)
                  </div>
                  <div className="text-[11px] text-[#5c3d22]">
                    หากขุดตลอด 23 วันเปิดเหมือง (8–30 หนาว): ~{(mineTotalProfit * 23).toLocaleString()}G
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#8f4f05]">
                  {mineTotalProfit.toLocaleString()}G
                </div>
              </div>

              <div className="rounded-xl bg-[#f5ecdc] border border-[#d7be98] p-3 text-xs text-[#4c2e16] space-y-1">
                <div className="font-bold text-[#3b2614]">เคล็ดลับลงเหมืองให้คุ้มสุด:</div>
                <ul className="list-disc pl-4 space-y-1">
                  <li>
                    กระเป๋าพกไอเทมได้จำกัด (8 ช่อง) — พก <strong>ม้า (Horse)</strong> ไปจอดหน้าทางเข้าหรือทยอยโยนของลงกล่องส่งของในฟาร์มเพื่อทำหลายรอบ!
                  </li>
                  <li>
                    ใช้ <strong>จอบระดับทอง (Gold Hoe)</strong> ชาร์จขุดทีเดียว 6 ช่อง หาหลุมลงชั้น 3–4 ได้เร็วมาก
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
