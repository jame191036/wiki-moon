'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  Heart,
  HeartHandshake,
  Home,
  Info,
  Milk,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  TrendingUp,
} from 'lucide-react';
import type { CalendarSeason } from '@/types/wiki';
import { SEASON_LABELS } from '@/lib/labels';

type AnimalKey = 'cow' | 'sheep' | 'chicken' | 'horse' | 'dog';

interface AnimalProfile {
  key: AnimalKey;
  nameTh: string;
  nameEn: string;
  obtain: string;
  cost: string;
  growth: string;
  pregnancy: string;
  maxCapacity: string;
  produce: string;
  festival: string;
  careSteps: string[];
  warnings: string[];
  grades?: { label: string; price: string; condition: string }[];
}

const HM64_ANIMALS: AnimalProfile[] = [
  {
    key: 'cow',
    nameTh: 'วัว & ลูกวัว',
    nameEn: 'Cow & Calf',
    obtain: 'ซื้อที่ Green Ranch (6,000G) หรือผสมพันธุ์ด้วย Miracle Potion (3,000G)',
    cost: '6,000G (ซื้อโต) / 3,000G (ยาผสมพันธุ์)',
    growth: 'ลูกวัวโตเป็นวัวสาว ~30–35 วัน (ประมาณ 1 ฤดู)',
    pregnancy: 'ตั้งท้อง 21 วันหลังฉีด Miracle Potion',
    maxCapacity: 'รวมกับแกะไม่เกิน 8 ตัวในคอกสัตว์ (Barn)',
    produce: 'นมวัววันละ 1 ขวด (Milk S / M / L / Gold) ด้วยเครื่องรีดนม Milker (1,800G)',
    festival: 'ประกวดวัว (Cow Festival — 4 ฤดูใบไม้ร่วง) ชนะแล้วได้อัลบั้มรูป #5 + นมทอง (500G)!',
    careSteps: [
      'คุย + แปรงขนด้วย Brush (600G จากร้านริค) + รีดนมด้วย Milker (1,800G) ทุกวัน',
      'ให้อาหาร Fodder (30G/วัน จาก Green Ranch) หรือปลูกหญ้า Grass Seeds (500G) ให้เดินกินฟรีในวันที่แดดออก',
      'ลูกวัว (Calf) ยังรีดนมไม่ได้ แต่ควรคุยและแปรงขนทุกวันเพื่อสะสมหัวใจรอไว้ก่อนโต — ข้อดีคือลูกวัวไม่ป่วย!',
      'หากต้องการขยายพันธุ์ ซื้อ Miracle Potion (3,000G) ใช้กับวัวโตเต็มวัยแล้วรอคลอดใน 21 วัน (ต้องมีช่องว่างในคอกเหลืออย่างน้อย 1 ช่อง)',
    ],
    warnings: [
      'ห้ามปล่อยวัวไว้นอกคอกในวันฝนตกหรือพายุไต้ฝุ่นเด็ดขาด เพราะจะป่วยและหยุดให้นมทันที',
      'ร้านขายยาสมุนไพร (Potion Shop) ปิดวันเสาร์-อาทิตย์ ควรซื้อยารักษาสัตว์ Animal Medicine (1,000G) ติดกระเป๋าไว้ 1–2 ขวดเสมอ!',
    ],
    grades: [
      { label: 'นมขนาดเล็ก (Milk S)', price: '100G / วัน', condition: 'วัวโตเต็มวัยระดับหัวใจเริ่มต้น (0–3 ดวง)' },
      { label: 'นมขนาดกลาง (Milk M)', price: '150G / วัน', condition: 'ดูแลสม่ำเสมอ ระดับหัวใจปานกลาง (4–6 ดวง)' },
      { label: 'นมขนาดใหญ่ (Milk L)', price: '300G / วัน', condition: 'ระดับหัวใจสูง (7–10 ดวง) — ของโปรดเอลลี่และเจฟฟ์!' },
      { label: 'นมทองคำ (Milk G)', price: '500G / วัน', condition: 'ปลดล็อกเฉพาะวัวที่ชนะการประกวด Cow Festival (4 ฤดูใบไม้ร่วง)!' },
    ],
  },
  {
    key: 'sheep',
    nameTh: 'แกะ & ลูกแกะ',
    nameEn: 'Sheep & Lamb',
    obtain: 'ซื้อที่ Green Ranch (4,000G) หรือผสมพันธุ์ด้วย Miracle Potion (3,000G)',
    cost: '4,000G (ซื้อโต) / 3,000G (ยาผสมพันธุ์)',
    growth: 'ลูกแกะโตเป็นแกะเต็มวัย ~30 วัน (1 ฤดู)',
    pregnancy: 'ตั้งท้อง 21 วันหลังฉีด Miracle Potion',
    maxCapacity: 'นับรวมโควตากับวัวไม่เกิน 8 ตัวในคอกสัตว์ (Barn)',
    produce: 'ตัดขนด้วย Clippers (1,000G จากร้านริค) ได้ทุกๆ 7 วัน (Wool 900G / Good Wool 1,800G)',
    festival: 'ขนแกะเป็นของโปรดอันดับ 1 ของแอน (Ann) และทำกำไรสูงมากต่อรอบการตัด!',
    careSteps: [
      'คุย + แปรงขนด้วย Brush ทุกวันเหมือนวัว เพื่อให้ระดับหัวใจพุ่งจนได้ "ขนแกะชั้นดี (Good Wool 1,800G)"',
      'เมื่อขนแกะฟูเต็มที่ ใช้กรรไกรตัดขนแกะ Clippers (1,000G) ตัดขาย แล้วขนจะงอกใหม่ใน 7 วัน',
      'กิน Fodder หรือหญ้าแปลงเดียวกับวัว — แนะนำเลี้ยงผสม วัว 6 + แกะ 2 หรือ วัว 5 + แกะ 3',
      'ลูกแกะ (Lamb) ไม่ป่วยเหมือนลูกวัว แต่ยังตัดขนไม่ได้จนกว่าจะโตเต็มวัย',
    ],
    warnings: [
      'แกะที่เพิ่งถูกตัดขนจะหนาวและป่วยง่ายขึ้นหากโดนฝน ต้องนำเข้าคอกทุกครั้งก่อนฝนตกหรือพายุ!',
      'อย่าลืมซื้อ Animal Medicine สำรองไว้เผื่อแกะป่วยในวันเสาร์-อาทิตย์',
    ],
    grades: [
      { label: 'ขนแกะธรรมดา (Wool)', price: '900G / 7 วัน (~129G/วัน)', condition: 'แกะโตเต็มวัยระดับหัวใจทั่วไป' },
      { label: 'ขนแกะชั้นดี (Good Wool)', price: '1,800G / 7 วัน (~257G/วัน)', condition: 'แกะที่ได้รับการดูแลและแปรงขนจนหัวใจสูง (8–10 ดวง)' },
    ],
  },
  {
    key: 'chicken',
    nameTh: 'ไก่ & ลูกเจี๊ยบ',
    nameEn: 'Chicken & Chick',
    obtain: 'ซื้อตัวแรกที่ Green Ranch (1,500G) แล้วนำไข่วางในตู้ฟักเพื่อขยายพันธุ์ฟรี!',
    cost: '1,500G (ซื้อแค่ 1 ตัวแรกก็พอ ที่เหลือฟักเองฟรี 0G!)',
    growth: 'ลูกเจี๊ยบโตเป็นแม่ไก่ใน 7 วัน',
    pregnancy: 'วางไข่ในตู้ฟัก (Incubator) ใช้เวลาฟัก 3–4 วัน',
    maxCapacity: 'สูงสุด 6 ตัวในเล้าไก่ (Chicken Coop — นับรวมลูกเจี๊ยบ)',
    produce: 'ไข่ไก่วันละ 1 ฟอง (50G) — เลี้ยงครบ 6 ตัวได้ 300G/วัน และใช้ทำสูตรอาหารหลายเมนู!',
    festival: 'เงื่อนไขบังคับของฉากจบปี 3 (Party Picture): ต้องมีไก่ที่แข็งแรงอย่างน้อย 1 ตัว!',
    careSteps: [
      'ซื้อแม่ไก่ 1 ตัวแรก (1,500G) จาก Green Ranch แล้วเก็บไข่ฟองแรกไปวางในตู้ฟักมุมซ้ายของเล้าไก่',
      'รอ 3–4 วันไข่จะฟักเป็นลูกเจี๊ยบ (Chick) — ลูกเจี๊ยบไม่ต้องให้อาหาร และอีก 7 วันจะโตเป็นแม่ไก่ออกไข่ทันที',
      'แม่ไก่โตเต็มวัยต้องให้อาหาร Chicken Feed (10G/วัน) หรือปล่อยข้างนอกวันแดดออก (ต้องล้อมรั้วไม้กันหมาป่า!)',
      'ไข่ไก่เป็นของโปรดของแอน, เกรย์, เอลลี่, คลิฟฟ์ (ให้ฤดูหนาวได้สูตร Spice Tea!) และใช้ปลดล็อกสูตรอาหารหลายเมนู',
    ],
    warnings: [
      'ห้ามปล่อยลูกเจี๊ยบหรือไก่ไว้นอกเล้าตอนพายุไต้ฝุ่นเด็ดขาด! ลูกเจี๊ยบที่อยู่นอกเล้าวันพายุจะตาย 100%',
      'ไก่กิน Chicken Feed เท่านั้น (กิน Fodder ของวัวไม่ได้) และถ้าไก่ป่วยแค่นำเข้าเล้าให้อาหารทุกวันเดี๋ยวก็หายเอง',
    ],
    grades: [
      { label: 'ไข่ไก่สด (Egg)', price: '50G / วัน (กำไร 40G หลังหักค่าอาหาร)', condition: 'แม่ไก่โตเต็มวัยที่ได้รับอาหารครบทุกวัน' },
    ],
  },
  {
    key: 'horse',
    nameTh: 'ม้า & ลูกม้า',
    nameEn: 'Horse & Foal',
    obtain: 'รับฟรี 100% จากดั๊ก/แอน ที่ Green Ranch ในฤดูใบไม้ผลิ ปีที่ 1 (ทุกวันที่ร้านเปิด ยกเว้นพฤหัสและเทศกาล)',
    cost: 'ฟรี (0G) — ห้ามพลาดเด็ดขาดในปีแรก!',
    growth: 'เป็นลูกม้า (Foal) 20 วัน → วันที่ 21 โตเต็มวัยขี่ได้และใช้กระเป๋าข้างอานได้!',
    pregnancy: 'ไม่มีการผสมพันธุ์ (เลี้ยงได้ 1 ตัว)',
    maxCapacity: '1 ตัว (อยู่ในคอกม้าข้างฟาร์ม / เดินรอบฟาร์ม)',
    produce: 'ขี่เดินทางไว + กระเป๋าข้างอานทำหน้าที่เป็น "กล่อง Shipping Bin เคลื่อนที่" โยนผัก/นม/ไข่ขายได้ทันที!',
    festival: 'แข่งม้า (17 ฤดูใบไม้ผลิ & 28 ฤดูใบไม้ร่วง) — ชนะรับอัลบั้มรูป #4/16 (Horse Race Photo)!',
    careSteps: [
      'รีบเดินไป Green Ranch ตั้งแต่สัปดาห์แรกของฤดูใบไม้ผลิ ปีที่ 1 เพื่อรับลูกม้าฟรีทันที',
      'ช่วง 20 วันแรกที่ยังเป็นลูกม้า: ยังขี่ไม่ได้ แต่ให้ผิวปากเรียก (ปุ่ม C) + คุย + แปรงขนด้วย Brush ทุกวัน!',
      'เมื่อโตเต็มวัย (วันที่ 21+): สามารถขี่วิ่งรอบฟาร์มได้ และนำผลผลิตทุกชนิดโยนใส่กระเป๋าข้างอานเพื่อส่งขายทันทีโดยไม่ต้องเดินกลับไปที่กล่อง Shipping Bin',
      'ฝึกขี่และแปรงขนให้หัวใจเต็ม 10 ดวงก่อนวันสมัครแข่งม้า (ดั๊กจะมาถามล่วงหน้า 1 วัน คือ 16 ใบไม้ผลิ / 27 ใบไม้ร่วง)',
    ],
    warnings: [
      'ม้าไม่ต้องให้อาหารและไม่ป่วย แต่หากละเลยไม่คุยไม่แปรงขนเลย ความสนิทจะตกและวิ่งช้าในงานแข่งม้า',
      'อย่าลืมรับลูกม้าให้ทันภายในฤดูใบไม้ผลิ ปีที่ 1!',
    ],
  },
  {
    key: 'dog',
    nameTh: 'สุนัขคู่ใจ',
    nameEn: 'Dog',
    obtain: 'อยู่กับเราตั้งแต่เริ่มเกมวันแรกในฟาร์ม (ตั้งชื่อได้ตอนเริ่มเกม)',
    cost: 'ฟรี (0G)',
    growth: 'โตเต็มวัยตั้งแต่เริ่มเกม',
    pregnancy: 'ไม่มีการผสมพันธุ์ (แต่อีเวนต์เพื่อนบ้านสามารถมีปฏิสัมพันธ์ได้)',
    maxCapacity: '1 ตัว',
    produce: 'ช่วยไล่สัตว์ป่าตอนกลางคืน + แข่งสุนัขฤดูหนาว + เงื่อนไขสำคัญของฉากจบปีที่ 3!',
    festival: 'แข่งสุนัข (Dog Race — 19 ฤดูหนาว) ชนะรับอัลบั้มรูป #6/16 + เหรียญแลกท่อนไม้ 500 ท่อน!',
    careSteps: [
      'อุ้มสุนัข (กดปุ่ม A) และวางลงอย่างน้อยวันละ 1 ครั้งทุกวันเพื่อเพิ่มค่าความรัก',
      'วางอาหารใส่ชามข้าวหน้าบ้านสุนัข (เช่น ปลาตัวเล็ก 30G, ของป่า, หรือผลผลิตฟาร์ม) เป็นประจำ',
      'พาเข้าบ้านก่อนนอนตอนกลางคืน โดยเฉพาะวันที่ฝนตก หิมะตก หรือพายุไต้ฝุ่น',
      'เป้าหมายสำคัญ: ปั้นค่าความรักสุนัขให้ถึง 200+ เพื่อผ่านเกณฑ์ฉากจบสูงสุด Party Picture (#16/16) ในวันที่ 1 ฤดูร้อน ปีที่ 3!',
    ],
    warnings: [
      'ทริคปั้นความรักสุนัขไวๆ: อุ้มสุนัขโชว์ให้คาเรนดู หรืออุ้มทุกวันไม่ขาดตั้งแต่ปีที่ 1 รับรองชนะแข่งสุนัข 19 ฤดูหนาวสบาย!',
      'ดั๊กจะมาถามสมัครแข่งสุนัขล่วงหน้าในวันที่ 18 ฤดูหนาว อย่าลืมกดตกลงส่งน้องหมาลงแข่ง',
    ],
  },
];

const TIMELINE_OPTIONS = [
  { id: 'cow-preg', label: 'วัว / แกะ ตั้งท้องหลังใช้ Miracle Potion', days: 21 },
  { id: 'calf-grow', label: 'ลูกวัว / ลูกแกะ โตเต็มวัยพร้อมรีดนม/ตัดขน', days: 30 },
  { id: 'egg-hatch', label: 'ฟักไข่ไก่ในตู้ฟัก (Incubator)', days: 3 },
  { id: 'chick-grow', label: 'ลูกเจี๊ยบโตเป็นแม่ไก่ออกไข่', days: 7 },
  { id: 'foal-grow', label: 'ลูกม้าโตเต็มวัย (ขี่ได้ + ใช้กระเป๋าข้างอาน)', days: 20 },
];

const SEASON_ORDER: CalendarSeason[] = ['SPRING', 'SUMMER', 'FALL', 'WINTER'];

function addGameDays(
  startSeason: CalendarSeason,
  startDay: number,
  addDays: number,
): { season: CalendarSeason; day: number; yearOffset: number } {
  const startIdx = SEASON_ORDER.indexOf(startSeason) * 30 + (startDay - 1);
  const targetIdx = startIdx + addDays;
  const yearOffset = Math.floor(targetIdx / 120);
  const withinYear = targetIdx % 120;
  const season = SEASON_ORDER[Math.floor(withinYear / 30)];
  const day = (withinYear % 30) + 1;
  return { season, day, yearOffset };
}

export function AnimalsGuideExplorer() {
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalKey>('cow');

  // Calculator 1: Birth & Growth Date Calculator
  const [calcType, setCalcType] = useState<string>('cow-preg');
  const [startSeason, setStartSeason] = useState<CalendarSeason>('SPRING');
  const [startDay, setStartDay] = useState<number>(1);

  // Calculator 2: Barn & Coop Income Planner
  const [cowsGold, setCowsGold] = useState<number>(1);
  const [cowsL, setCowsL] = useState<number>(4);
  const [cowsS, setCowsS] = useState<number>(1);
  const [sheepGood, setSheepGood] = useState<number>(2);
  const [sheepNorm, setSheepNorm] = useState<number>(0);
  const [chickens, setChickens] = useState<number>(6);
  const [useFreeGrass, setUseFreeGrass] = useState<boolean>(true);

  const current =
    HM64_ANIMALS.find((a) => a.key === selectedAnimal) ?? HM64_ANIMALS[0];

  const calcResult = useMemo(() => {
    const opt =
      TIMELINE_OPTIONS.find((t) => t.id === calcType) ?? TIMELINE_OPTIONS[0];
    const safeDay = Math.max(1, Math.min(30, startDay || 1));
    const end = addGameDays(startSeason, safeDay, opt.days);
    return { opt, end };
  }, [calcType, startSeason, startDay]);

  const barnTotal = cowsGold + cowsL + cowsS + sheepGood + sheepNorm;
  const barnExceeded = barnTotal > 8;
  const coopExceeded = chickens > 6;

  const incomeSummary = useMemo(() => {
    // 30-day season calculations
    const cowDaily = cowsGold * 500 + cowsL * 300 + cowsS * 100;
    const sheepSeason = (sheepGood * 1800 + sheepNorm * 900) * 4; // ~4 shearings per 30-day season (every 7 days)
    const chickenDaily = chickens * 50;

    const seasonRevenue = cowDaily * 30 + sheepSeason + chickenDaily * 30;
    const barnFeedSeason = useFreeGrass ? 0 : barnTotal * 30 * 30; // 30G Fodder/day
    const chickenFeedSeason = chickens * 10 * 30; // 10G Chicken Feed/day
    const totalFeedCost = barnFeedSeason + chickenFeedSeason;
    const netSeasonProfit = seasonRevenue - totalFeedCost;
    const avgDailyNet = Math.round(netSeasonProfit / 30);

    return {
      seasonRevenue,
      totalFeedCost,
      netSeasonProfit,
      avgDailyNet,
    };
  }, [cowsGold, cowsL, cowsS, sheepGood, sheepNorm, chickens, useFreeGrass, barnTotal]);

  return (
    <div className="space-y-6">
      {/* Quick Capacity & Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="almanac-card p-4 space-y-1">
          <div className="text-xs font-bold text-[#765638] flex items-center gap-1.5">
            <Home className="w-3.5 h-3.5 text-[#4e8d32]" />
            <span>คอกสัตว์ใหญ่ (Barn)</span>
          </div>
          <div className="text-xl font-bold text-[#3b2614]">สูงสุด 8 ตัว</div>
          <div className="text-[11px] text-[#765638]">นับรวมวัว + แกะ (และลูกสัตว์)</div>
        </div>
        <div className="almanac-card p-4 space-y-1">
          <div className="text-xs font-bold text-[#765638] flex items-center gap-1.5">
            <Home className="w-3.5 h-3.5 text-[#8f4f05]" />
            <span>เล้าไก่ (Chicken Coop)</span>
          </div>
          <div className="text-xl font-bold text-[#3b2614]">สูงสุด 6 ตัว</div>
          <div className="text-[11px] text-[#765638]">ฟักไข่ 3–4 วัน / โต 7 วัน</div>
        </div>
        <div className="almanac-card p-4 space-y-1">
          <div className="text-xs font-bold text-[#765638] flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#9b2c4e]" />
            <span>ลูกม้า (Green Ranch)</span>
          </div>
          <div className="text-xl font-bold text-[#3b2614]">ฟรี ปีที่ 1</div>
          <div className="text-[11px] text-[#765638]">โตเต็มวัยใน 20 วัน (ขี่ & ส่งของได้)</div>
        </div>
        <div className="almanac-card p-4 space-y-1">
          <div className="text-xs font-bold text-[#765638] flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-[#9b2c4e]" />
            <span>สุนัขคู่ใจ (Dog)</span>
          </div>
          <div className="text-xl font-bold text-[#3b2614]">เป้าหมาย 200+</div>
          <div className="text-[11px] text-[#765638]">สำหรับแข่งสุนัข & ฉากจบปีที่ 3</div>
        </div>
      </div>

      {/* Animal Selector Tabs */}
      <div className="almanac-card p-3 flex flex-wrap gap-2">
        {HM64_ANIMALS.map((a) => {
          const active = a.key === selectedAnimal;
          return (
            <button
              key={a.key}
              type="button"
              onClick={() => setSelectedAnimal(a.key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition-all ${
                active
                  ? 'bg-[#4e8d32] border-[#2f5414] text-white shadow-[2px_2px_0px_#2f5414]'
                  : 'bg-[#f5ecdc] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]'
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              <span>{a.nameTh}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Animal Deep-Dive Card */}
      <div className="almanac-card-deep p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b-2 border-[#e3d2b6]">
          <div>
            <h2 className="text-2xl font-bold text-[#3b2614]">
              {current.nameTh}{' '}
              <span className="text-base font-medium text-[#765638]">
                ({current.nameEn})
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#5c3d22] mt-1">
              {current.obtain}
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#fef2cf] border-2 border-[#dfc17a] text-xs font-bold text-[#854d0e]">
            ราคา: {current.cost}
          </span>
        </div>

        {/* Key Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl bg-[#f5ecdc] border border-[#d5bc96] p-3.5 space-y-1">
            <div className="font-bold text-[#765638] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#4e8d32]" /> ระยะการเติบโต
            </div>
            <div className="font-bold text-[#3b2614] leading-relaxed">
              {current.growth}
            </div>
          </div>
          <div className="rounded-xl bg-[#f5ecdc] border border-[#d5bc96] p-3.5 space-y-1">
            <div className="font-bold text-[#765638] flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-[#9b2c4e]" /> การผสมพันธุ์ / ฟักไข่
            </div>
            <div className="font-bold text-[#3b2614] leading-relaxed">
              {current.pregnancy}
            </div>
          </div>
          <div className="rounded-xl bg-[#f5ecdc] border border-[#d5bc96] p-3.5 space-y-1">
            <div className="font-bold text-[#765638] flex items-center gap-1">
              <Milk className="w-3.5 h-3.5 text-[#1d5478]" /> ผลผลิต & ประโยชน์
            </div>
            <div className="font-bold text-[#3b2614] leading-relaxed">
              {current.produce}
            </div>
          </div>
          <div className="rounded-xl bg-[#fef4d8] border border-[#e5be63] p-3.5 space-y-1">
            <div className="font-bold text-[#854d0e] flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> เทศกาล & รางวัลสำคัญ
            </div>
            <div className="font-bold text-[#4a311b] leading-relaxed">
              {current.festival}
            </div>
          </div>
        </div>

        {/* Product Grade Table (if applicable) */}
        {current.grades && current.grades.length > 0 && (
          <div className="rounded-xl border-2 border-[#cfb289] overflow-hidden">
            <div className="bg-[#efe2ca] px-4 py-2.5 text-xs font-bold text-[#3b2614] border-b border-[#cfb289]">
              ตารางเกรดผลผลิตและราคาขาย ({current.nameTh})
            </div>
            <div className="divide-y divide-[#e3d2b6] bg-white text-xs">
              {current.grades.map((g) => (
                <div
                  key={g.label}
                  className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                >
                  <div className="font-bold text-[#3b2614]">{g.label}</div>
                  <div className="text-[#5c3d22] flex-1 sm:px-4">
                    {g.condition}
                  </div>
                  <div className="font-mono font-bold text-[#2f5414] shrink-0">
                    {g.price}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Care Steps & Warnings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#e6f3d8]/55 border-2 border-[#9fc478] p-4 space-y-2">
            <div className="font-bold text-xs text-[#2f5414] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>วิธีเลี้ยงและเพิ่มหัวใจให้ไวที่สุด</span>
            </div>
            <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#3b2614] leading-relaxed">
              {current.careSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-[#fbe1e1]/65 border-2 border-[#e09393] p-4 space-y-2">
            <div className="font-bold text-xs text-[#8e1b1b] flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4" />
              <span>ข้อควรระวัง อาการป่วย และพายุ</span>
            </div>
            <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#6b1a1a] leading-relaxed">
              {current.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive Tools Row: Date Calculator + Barn Income Planner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Tool 1: Birth & Growth Date Calculator */}
        <div className="lg:col-span-5 almanac-card p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#3b2614] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#4e8d32]" />
              <span>คำนวณวันคลอดลูกวัว / ฟักไข่ / ม้าโต</span>
            </h3>
            <p className="text-xs text-[#765638] mt-0.5">
              คำนวณข้ามฤดูอัตโนมัติ (1 ฤดู = 30 วัน) เพื่อวางแผนก่อนวันประกวด!
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="block font-bold text-[#3b2614]">
                เลือกเหตุการณ์สัตว์เลี้ยง
              </label>
              <select
                value={calcType}
                onChange={(e) => setCalcType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-medium"
              >
                {TIMELINE_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} ({t.days} วัน)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block font-bold text-[#3b2614]">
                  ฤดูที่เริ่ม
                </label>
                <select
                  value={startSeason}
                  onChange={(e) =>
                    setStartSeason(e.target.value as CalendarSeason)
                  }
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-medium"
                >
                  {SEASON_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {SEASON_LABELS[s].th}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block font-bold text-[#3b2614]">
                  วันที่เริ่ม (1–30)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={startDay}
                  onChange={(e) => setStartDay(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-bold"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#fef4d8] border-2 border-[#dfc17a] p-4 space-y-1">
            <div className="text-[11px] font-bold text-[#854d0e] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>วันครบกำหนด ({calcResult.opt.days} วันถัดไป):</span>
            </div>
            <div className="text-xl font-bold text-[#3b2614]">
              วันที่ {calcResult.end.day} {SEASON_LABELS[calcResult.end.season].th}
              {calcResult.end.yearOffset > 0
                ? ` (+${calcResult.end.yearOffset} ปีถัดไป)`
                : ''}
            </div>
            <div className="text-[11px] text-[#6d4013]">
              {calcResult.opt.label}
            </div>
          </div>
        </div>

        {/* Tool 2: Barn & Coop Income Planner */}
        <div className="lg:col-span-7 almanac-card p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#3b2614] flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#8f4f05]" />
                <span>วางแผนโควตาคอกสัตว์ & คำนวณรายได้ต่อฤดู (30 วัน)</span>
              </h3>
              <p className="text-xs text-[#765638] mt-0.5">
                จำลองจำนวนวัว แกะ และไก่ในฟาร์ม เพื่อดูรายได้สุทธิต่อวันและต่อฤดู
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2f5414] bg-[#e6f3d8] border border-[#9fc478] px-3 py-1.5 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={useFreeGrass}
                onChange={(e) => setUseFreeGrass(e.target.checked)}
                className="accent-[#4e8d32] w-3.5 h-3.5"
              />
              <span>ปลูกหญ้าให้กินฟรี (0G)</span>
            </label>
          </div>

          {(barnExceeded || coopExceeded) && (
            <div className="rounded-xl bg-[#fbe1e1] border-2 border-[#e09393] px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-[#8e1b1b]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {barnExceeded && `คอกสัตว์ (Barn) เกินความจุ! (${barnTotal} / 8 ตัว) `}
                {coopExceeded && `เล้าไก่ (Coop) เกินความจุ! (${chickens} / 6 ตัว)`}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <NumberInput label="วัวนมทอง (500G/วัน)" value={cowsGold} max={8} onChange={setCowsGold} />
            <NumberInput label="วัวนมใหญ่ L (300G/วัน)" value={cowsL} max={8} onChange={setCowsL} />
            <NumberInput label="วัวนมเล็ก S (100G/วัน)" value={cowsS} max={8} onChange={setCowsS} />
            <NumberInput label="แกะขนดี (1,800G/7วัน)" value={sheepGood} max={8} onChange={setSheepGood} />
            <NumberInput label="แกะธรรมดา (900G/7วัน)" value={sheepNorm} max={8} onChange={setSheepNorm} />
            <NumberInput label="แม่ไก่ (50G/วัน, max 6)" value={chickens} max={6} onChange={setChickens} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl bg-[#f5ecdc] border border-[#cfb289] p-3">
              <div className="text-[11px] text-[#765638]">ความจุคอก</div>
              <div className="text-sm font-bold text-[#3b2614] mt-0.5">
                Barn {barnTotal}/8 • Coop {chickens}/6
              </div>
            </div>
            <div className="rounded-xl bg-[#f5ecdc] border border-[#cfb289] p-3">
              <div className="text-[11px] text-[#765638]">รายได้ / ฤดู</div>
              <div className="text-sm font-mono font-bold text-[#3b2614] mt-0.5">
                {incomeSummary.seasonRevenue.toLocaleString()}G
              </div>
            </div>
            <div className="rounded-xl bg-[#fbe1e1]/55 border border-[#e09393] p-3">
              <div className="text-[11px] text-[#8e1b1b]">ค่าอาหาร / ฤดู</div>
              <div className="text-sm font-mono font-bold text-[#8e1b1b] mt-0.5">
                -{incomeSummary.totalFeedCost.toLocaleString()}G
              </div>
            </div>
            <div className="rounded-xl bg-[#e6f3d8] border-2 border-[#4e8d32] p-3">
              <div className="text-[11px] font-bold text-[#2f5414] flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> กำไรสุทธิ / ฤดู
              </div>
              <div className="text-sm font-mono font-bold text-[#2f5414] mt-0.5">
                +{incomeSummary.netSeasonProfit.toLocaleString()}G
              </div>
              <div className="text-[10px] text-[#446b24]">
                (~{incomeSummary.avgDailyNet.toLocaleString()}G/วัน)
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#f5ecdc] border border-[#d8c19e] p-3 flex items-start gap-2 text-[11px] text-[#5c3d22]">
            <Info className="w-4 h-4 text-[#8f4f05] shrink-0 mt-0.5" />
            <span>
              <strong>เคล็ดลับมือโปร:</strong> ปลูกหญ้า Grass Seeds ไว้ในฟาร์มช่วงฤดูใบไม้ผลิ-ร้อนแล้วใช้เคียวเกี่ยวเก็บตุนเป็น Fodder ไว้ในไซโลสำหรับฤดูหนาว จะช่วยประหยัดค่า Fodder ได้หลายพัน G!
            </span>
          </div>
        </div>
      </div>

      {/* Quick Complete Comparison Table */}
      <div className="almanac-card overflow-hidden">
        <div className="bg-[#efe2ca] px-5 py-3.5 border-b-2 border-[#5c3d22] flex items-center gap-2 font-bold text-sm text-[#3b2614]">
          <ShieldAlert className="w-4 h-4 text-[#8f4f05]" />
          <span>ตารางเปรียบเทียบสัตว์เลี้ยงทั้งหมดใน Harvest Moon 64</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5ecdc] border-b border-[#cfb289] text-[#4c2e16]">
                <th className="py-3 px-4 font-bold">สัตว์</th>
                <th className="py-3 px-3 font-bold">ราคาซื้อ / วิธีรับ</th>
                <th className="py-3 px-3 font-bold">ระยะโต</th>
                <th className="py-3 px-3 font-bold">ตั้งท้อง / ฟัก</th>
                <th className="py-3 px-3 font-bold">ความจุ</th>
                <th className="py-3 px-4 font-bold">ผลผลิตหลัก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3d2b6]">
              {HM64_ANIMALS.map((a, idx) => (
                <tr
                  key={a.key}
                  onClick={() => setSelectedAnimal(a.key)}
                  className={`${
                    idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'
                  } hover:bg-[#fef4d8] cursor-pointer`}
                >
                  <td className="py-3 px-4 font-bold text-[#3b2614]">
                    {a.nameTh}
                  </td>
                  <td className="py-3 px-3 text-[#5c3d22]">{a.cost}</td>
                  <td className="py-3 px-3 text-[#5c3d22]">{a.growth}</td>
                  <td className="py-3 px-3 text-[#5c3d22]">{a.pregnancy}</td>
                  <td className="py-3 px-3 text-[#5c3d22]">{a.maxCapacity}</td>
                  <td className="py-3 px-4 text-[#2f5414] font-semibold">
                    {a.produce}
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

function NumberInput({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-bold text-[#3b2614]">
        {label}
      </label>
      <input
        type="number"
        min={0}
        max={max}
        value={value}
        onChange={(e) =>
          onChange(Math.max(0, Math.min(max, Number(e.target.value) || 0)))
        }
        className="w-full px-3 py-1.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm font-bold text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
      />
    </div>
  );
}
