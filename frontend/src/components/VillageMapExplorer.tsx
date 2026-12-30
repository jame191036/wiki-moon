'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Fish,
  Heart,
  Home,
  MapPin,
  Mountain,
  ShoppingBag,
  Sparkles,
  Store,
  Tractor,
  Trees,
  Users,
  Waves,
  Wine,
  XCircle,
} from 'lucide-react';
import type {
  CalendarSeason,
  CalendarShopSchedule,
  GameLocation,
  Npc,
} from '@/types/wiki';
import { SEASON_LABELS } from '@/lib/labels';
import { SeasonIcon } from '@/components/WikiIcons';

type MapZoneFilter = 'ALL' | 'SHOP' | 'FARM' | 'NATURE' | 'POWER_BERRY' | 'BACHELORETTES';

interface MapPinDef {
  id: string;
  locationSlug?: string;
  zone: 'MOUNTAIN' | 'FARM' | 'RANCH' | 'VILLAGE' | 'VINEYARD' | 'BEACH';
  x: number; // SVG 0..900
  y: number; // SVG 0..580
  shortLabel: string;
  titleTh: string;
  titleEn: string;
  category: 'SHOP' | 'FARM' | 'TOWN' | 'NATURE';
  hasPowerBerry?: boolean;
  powerBerryNotes?: string[];
  bacheloretteSlugs?: string[];
  npcSlugs: string[];
  highlights: string[];
  icon: 'home' | 'shop' | 'tractor' | 'mountain' | 'wine' | 'waves' | 'book' | 'sparkles' | 'fish';
}

const WEEKDAYS = [
  { idx: 0, label: 'อาทิตย์' },
  { idx: 1, label: 'จันทร์' },
  { idx: 2, label: 'อังคาร' },
  { idx: 3, label: 'พุธ' },
  { idx: 4, label: 'พฤหัสบดี' },
  { idx: 5, label: 'ศุกร์' },
  { idx: 6, label: 'เสาร์' },
];

const HM64_MAP_PINS: MapPinDef[] = [
  // NORTH: MOON MOUNTAIN
  {
    id: 'goddess-sprites-mine',
    locationSlug: 'mountain-and-pond',
    zone: 'MOUNTAIN',
    x: 245,
    y: 92,
    shortLabel: 'บ่อเทพธิดา & ถ้ำภูติ & เหมือง',
    titleTh: 'ยอดเขา: บ่อน้ำเทพธิดา ถ้ำภูติ & เหมืองฤดูหนาว',
    titleEn: 'Moon Mountain — Goddess Pond, Sprites Cave & Winter Mine',
    category: 'NATURE',
    hasPowerBerry: true,
    powerBerryNotes: [
      'Power Berry #2: โยนผลผลิตลงบ่อน้ำเทพธิดาตอนพลังเต็ม',
      'Power Berry #6: ขุดชั้นล่างในเหมืองฤดูหนาว',
      'Power Berry #8: แลกลูกแก้วจากสตูกับภูติตัวขวาสุดในถ้ำ',
    ],
    bacheloretteSlugs: ['popuri'],
    npcSlugs: ['harvest-goddess', 'harvest-sprites', 'cliff', 'popuri'],
    highlights: [
      'จุดปลูกเมล็ด Blue Mist Flower ข้างบ่อเทพธิดาสำหรับรูป #15 โปปุริ',
      'แช่บ่อน้ำพุร้อนฟรี (สร้าง 12–16 ฤดูหนาว ปี 1) ฟื้นพลัง 100%',
      'ขุดแร่ Rare Metal (1,000G) และ Weather Vane ในเหมืองฤดูหนาว',
    ],
    icon: 'sparkles',
  },
  {
    id: 'carpenters-restaurant',
    locationSlug: 'carpenters-house',
    zone: 'MOUNTAIN',
    x: 470,
    y: 112,
    shortLabel: 'บ้านช่างไม้ & ร้านอาหารเขา',
    titleTh: 'บ้านช่างไม้ & ร้านอาหารบนภูเขา',
    titleEn: "Carpenter's House & Mountain Restaurant",
    category: 'TOWN',
    npcSlugs: ['carpenters', 'mountain-couple'],
    highlights: [
      'สั่งต่อเติมบ้านทั้ง 6 ส่วน (ห้องครัว ห้องน้ำ บันได เฉลียง เตียงเด็ก เรือนกระจก)',
      'ทำงานพิเศษสร้างสะพาน (22–27 ใบไม้ร่วง ปี 1) & บ่อน้ำพุร้อน (12–16 หนาว ปี 1) ได้วันละ 1,000G + รูป #7',
      'รับสูตรอาหาร 2 เมนูจากคุณตาจิจิและคุณยายซิดนีย์ (ระวัง Herb Rice Cake เฉพาะฤดูใบไม้ผลิ!)',
    ],
    icon: 'mountain',
  },
  {
    id: 'fisherman-pond',
    locationSlug: 'mountain-and-pond',
    zone: 'MOUNTAIN',
    x: 710,
    y: 118,
    shortLabel: 'บึงตกปลา & กัปปะ',
    titleTh: 'เต็นท์ชาวประมง & บึงกัปปะ',
    titleEn: "Fisherman's Tent & Kappa Pond",
    category: 'NATURE',
    hasPowerBerry: true,
    powerBerryNotes: [
      'Power Berry #7: เดินข้ามบึงน้ำแข็งฤดูหนาวใช้ค้อนทองทุบหินยักษ์',
      'Power Berry #10: โยนปลาใหญ่ลงบึงให้กัปปะ (09:00–17:00 วันแดดออก)',
      'Blue Power Berry: โยนปลาเล็ก/กลางลงบึงให้กัปปะ',
    ],
    bacheloretteSlugs: ['elli'],
    npcSlugs: ['fisherman-greg', 'kappa', 'elli'],
    highlights: [
      'คุยกับเกร็กเพื่อรับเบ็ดตกปลา (Fishing Rod) ฟรีตั้งแต่วันแรก! (เฉพาะฤดูใบไม้ผลิ–ใบไม้ร่วง เกร็กไม่อยู่ฤดูหนาว)',
      'จุดเก็บของป่าฟรีทุกฤดู (เบอร์รี เห็ด องุ่นป่า วอลนัต) และตัดตอไม้ทำท่อนไม้',
    ],
    icon: 'fish',
  },

  // MIDDLE: FARM -> CROSSROADS -> GREEN RANCH
  {
    id: 'your-farm',
    zone: 'FARM',
    x: 195,
    y: 255,
    shortLabel: 'ฟาร์มของเรา',
    titleTh: 'ฟาร์มของเรา (Your Farm)',
    titleEn: 'Your Homestead & Farm',
    category: 'FARM',
    hasPowerBerry: true,
    powerBerryNotes: [
      'Power Berry #1: สุ่มขุดดินด้วยจอบในแปลงผักของเรา',
      'จุดเริ่มต้น Power Berry #8: ปลูก Moondrop 1 แปลง + Pink Cat Mint 4 แปลงให้สตูมาเยี่ยม',
    ],
    npcSlugs: ['zack'],
    highlights: [
      'กดสำรวจต้นไม้ใหญ่หลังเล้าไก่เพื่อเก็บ "แผนที่สมบัติ" → ขุดเจอ "กล่องดนตรีพัง" ในฟาร์ม',
      'เลี้ยงวัว+แกะได้สูงสุด 8 ตัวใน Barn และไก่สูงสุด 6 ตัวใน Coop',
      'สถานที่จัดงานเลี้ยงฉากจบสูงสุด #16 Party Picture เช้าวันที่ 1 ฤดูร้อน ปีที่ 3',
    ],
    icon: 'home',
  },
  {
    id: 'crossroads',
    zone: 'VILLAGE',
    x: 455,
    y: 258,
    shortLabel: 'ทางแยกกลาง',
    titleTh: 'ทางแยกกลาง (The Crossroads)',
    titleEn: 'The Crossroads',
    category: 'TOWN',
    npcSlugs: ['harris', 'cliff'],
    highlights: [
      'จุดศูนย์กลางเชื่อมต่อทั้ง 4 ทิศ: เหนือไปภูเขา, ซ้ายเข้าฟาร์มเรา, ขวาไป Green Ranch, ล่างเข้าหมู่บ้านฟลาวเวอร์บัด',
      'มักพบแฮร์ริส (บุรุษไปรษณีย์) เดินผ่านในช่วงสาย',
    ],
    icon: 'mountain',
  },
  {
    id: 'green-ranch',
    locationSlug: 'green-ranch',
    zone: 'RANCH',
    x: 720,
    y: 255,
    shortLabel: 'ฟาร์มสัตว์ Green Ranch',
    titleTh: 'ฟาร์มสัตว์กรีนแรนช์ (Green Ranch)',
    titleEn: 'Green Ranch',
    category: 'FARM',
    bacheloretteSlugs: ['ann'],
    npcSlugs: ['doug', 'ann', 'gray'],
    highlights: [
      'มารับลูกม้าฟรีจากดั๊ก/แอนในช่วงฤดูใบไม้ผลิ ปีที่ 1 (ปิดวันพฤหัสบดี)',
      'ซื้อวัว (6,000G), แกะ (4,000G), ไก่ (1,500G), อาหารสัตว์ และ Miracle Potion (3,000G)',
      'พบแอนและเกรย์ทำงานดูแลสัตว์ประจำที่นี่ทุกวัน',
    ],
    icon: 'tractor',
  },

  // SOUTH-WEST: VINEYARD & BEACH
  {
    id: 'vineyard',
    locationSlug: 'vineyard',
    zone: 'VINEYARD',
    x: 155,
    y: 412,
    shortLabel: 'ไร่องุ่น Vineyard',
    titleTh: 'ไร่องุ่น (The Vineyard)',
    titleEn: 'The Vineyard',
    category: 'FARM',
    bacheloretteSlugs: ['karen'],
    npcSlugs: ['karen', 'kai', 'gotz', 'sasha'],
    highlights: [
      'บ้านของคาเรนและจุดพบไคในเวลากลางวัน',
      'สถานที่ทำเควสต์ลับกอบกู้ต้นองุ่น (Door to Heaven) เพื่อป้องกันไม่ให้คาเรนย้ายออกจากเมือง!',
    ],
    icon: 'wine',
  },
  {
    id: 'beach',
    locationSlug: 'beach',
    zone: 'BEACH',
    x: 165,
    y: 522,
    shortLabel: 'ชายหาด & ท่าเรือ',
    titleTh: 'ชายหาดและท่าเรือ (Flower Bud Beach)',
    titleEn: 'Flower Bud Beach & Pier',
    category: 'NATURE',
    hasPowerBerry: true,
    powerBerryNotes: [
      'Power Berry #3: สุ่มตกปลาได้เฉพาะที่ท่าเรือชายหาดแห่งนี้เท่านั้น!',
    ],
    bacheloretteSlugs: ['karen'],
    npcSlugs: ['karen', 'cliff', 'fisherman-greg'],
    highlights: [
      'จุดตกปลาทะเลที่ตกได้ทั้ง 4 ฤดู (ฤดูหนาวน้ำไม่แข็ง!)',
      'สถานที่จัดงานเทศกาลดอกไม้ไฟ (1 ร้อน), ลอยโคมไม้ไผ่ (7 ร้อน), หิ่งห้อย (17 ร้อน), และว่ายน้ำ (24 ร้อน)',
    ],
    icon: 'waves',
  },

  // SOUTH-CENTER & EAST: FLOWER BUD VILLAGE
  {
    id: 'flower-shop',
    locationSlug: 'flower-shop',
    zone: 'VILLAGE',
    x: 375,
    y: 370,
    shortLabel: 'ร้านดอกไม้',
    titleTh: 'ร้านดอกไม้ (Flower Shop)',
    titleEn: 'Flower Shop',
    category: 'SHOP',
    hasPowerBerry: true,
    powerBerryNotes: [
      'Power Berry #9: คุยกับบาซิลตอนกลับหมู่บ้าน (15 ใบไม้ผลิ ปีที่ 2+)',
    ],
    bacheloretteSlugs: ['popuri'],
    npcSlugs: ['popuri', 'lillia', 'basil'],
    highlights: [
      'ซื้อเมล็ดผักประจำฤดู เมล็ดหญ้า (500G) เมล็ดสตรอว์เบอร์รีฤดูหนาว และเมล็ด Blue Mist (25 ใบไม้ผลิ ปี 2+)',
      'ซื้อเมล็ดสะสมแต้มบัตร Flower Shop Card ครบ 10 แต้มลุ้นรางวัล!',
    ],
    icon: 'shop',
  },
  {
    id: 'bakery',
    locationSlug: 'bakery',
    zone: 'VILLAGE',
    x: 505,
    y: 370,
    shortLabel: 'ร้านเบเกอรี่',
    titleTh: 'ร้านเบเกอรี่ (Bakery)',
    titleEn: 'Bakery',
    category: 'SHOP',
    bacheloretteSlugs: ['elli'],
    npcSlugs: ['elli', 'jeff', 'ellen'],
    highlights: [
      'ขายเค้ก (300G) ขนมปัง และคุกกี้ (ซื้อที่เคาน์เตอร์เพื่อสะสมแต้ม Bakery Card)',
      'หน้าเก้าอี้โยกด้านนอกร้านคือจุดที่คุณยายเอลเลนนั่งประจำ (ระวังอีเวนต์ปีที่ 2!)',
    ],
    icon: 'shop',
  },
  {
    id: 'ricks-saibara',
    locationSlug: 'ricks-tool-shop',
    zone: 'VILLAGE',
    x: 645,
    y: 372,
    shortLabel: 'ร้านริค & ร้านไซบาระ',
    titleTh: 'ร้านอุปกรณ์ของริค & ร้านงานฝีมือไซบาระ',
    titleEn: "Rick's Tool Shop & Saibara's Craft Shop",
    category: 'SHOP',
    npcSlugs: ['rick', 'saibara'],
    highlights: [
      'ร้านริค (ปิด พ./ส./อา.): ซื้อแปรง เครื่องรีดนม กรรไกร ขนนกสีฟ้า และซ่อมกล่องดนตรีพังฟรี!',
      'ร้านไซบาระ (ปิด จ./ส./อา.): ซื้อขลุ่ยโอคารินา (1,200G ในฤดูใบไม้ร่วง)',
    ],
    icon: 'shop',
  },
  {
    id: 'church-bar',
    locationSlug: 'bar',
    zone: 'VILLAGE',
    x: 778,
    y: 412,
    shortLabel: 'โบสถ์ & บาร์หมู่บ้าน',
    titleTh: 'โบสถ์ประจำหมู่บ้าน & บาร์ (Village Bar)',
    titleEn: 'Church & Village Bar',
    category: 'SHOP',
    bacheloretteSlugs: ['karen', 'maria'],
    npcSlugs: ['duke', 'pastor-brown', 'karen', 'kai', 'doug', 'gray'],
    highlights: [
      'บาร์เปิดช่วงค่ำ 18:00–24:00 น. (ปิดวันอาทิตย์): แหล่งพบคาเรน ดั๊ก เกรย์ ไค และฝึกดื่มไวน์รับวันปีใหม่',
      'โบสถ์: สถานที่จัดพิธีแต่งงานและพบมาเรียในวันหยุดห้องสมุด',
    ],
    icon: 'wine',
  },
  {
    id: 'town-square',
    zone: 'VILLAGE',
    x: 505,
    y: 465,
    shortLabel: 'จัตุรัสหมู่บ้าน',
    titleTh: 'จัตุรัสหมู่บ้านฟลาวเวอร์บัด (Town Square)',
    titleEn: 'Flower Bud Town Square',
    category: 'TOWN',
    hasPowerBerry: true,
    powerBerryNotes: [
      'Power Berry #4: ซื้อจากพ่อค้าชุดดำ Sammy ในเทศกาลดอกไม้ (23 ใบไม้ผลิ, 1,000G)',
      'Power Berry #5: ชนะเทศกาลหาไข่ครั้งแรก (20 ใบไม้ร่วง)',
    ],
    npcSlugs: ['mayor-thomas', 'kent', 'stu', 'may'],
    highlights: [
      'ลานจัดเทศกาลหลักเกือบทั้งหมดของเกม (หว่านเมล็ด, แข่งม้า, ดอกไม้, ประกวดผัก, เก็บเกี่ยว, หาไข่, แข่งสุนัข)',
      'มีถังขยะสำหรับทิ้งขยะที่ตกปลาติดเบ็ดขึ้นมา (ห้ามโยนทิ้งพื้น!)',
    ],
    icon: 'sparkles',
  },
  {
    id: 'library-mayor',
    locationSlug: 'library',
    zone: 'VILLAGE',
    x: 375,
    y: 505,
    shortLabel: 'ห้องสมุด & บ้านนายกฯ',
    titleTh: 'ห้องสมุดหมู่บ้าน & บ้านนายกเทศมนตรี',
    titleEn: "Village Library & Mayor's House",
    category: 'TOWN',
    bacheloretteSlugs: ['maria'],
    npcSlugs: ['maria', 'mayor-thomas', 'anna'],
    highlights: [
      'จุดพบมาเรียประจำทุกวันทำการ (ปิดวันจันทร์ และปิดตลอดฤดูร้อน!)',
      'อ่านหนังสือเคล็ดลับเกษตรและยืมหนังสือจากมาเรียได้',
    ],
    icon: 'book',
  },
  {
    id: 'potion-midwife',
    locationSlug: 'potion-shop',
    zone: 'VILLAGE',
    x: 650,
    y: 510,
    shortLabel: 'ร้านขายยา & บ้านหมอตำแย',
    titleTh: 'ร้านขายยาสมุนไพร & บ้านหมอตำแย',
    titleEn: "Potion Shop & Midwife's House",
    category: 'SHOP',
    npcSlugs: ['potion-shop-dealer', 'kent', 'stu', 'midwife', 'may'],
    highlights: [
      'ซื้อยารักษาสัตว์ (Animal Medicine 1,000G) และยาเพิ่มพลัง — ปิดเสาร์-อาทิตย์ ควรซื้อยาสัตว์ตุนไว้เสมอ!',
      'พบเคนท์ สตู เมย์ และคุณยายหมอตำแย (แจกสูตร Eggplant with Miso Paste)',
    ],
    icon: 'shop',
  },
];

interface VillageMapExplorerProps {
  gameSlug: string;
  locations: GameLocation[];
  shops: CalendarShopSchedule[];
  npcs: Npc[];
}

export function VillageMapExplorer({
  gameSlug,
  locations,
  shops,
  npcs,
}: VillageMapExplorerProps) {
  const [selectedPinId, setSelectedPinId] = useState<string>('your-farm');
  const [filter, setFilter] = useState<MapZoneFilter>('ALL');
  const [season, setSeason] = useState<CalendarSeason>('SPRING');
  const [weekday, setWeekday] = useState<number>(1); // Monday default

  const locBySlug = useMemo(
    () => new Map(locations.map((l) => [l.slug, l])),
    [locations],
  );
  const shopBySlug = useMemo(
    () => new Map(shops.map((s) => [s.slug, s])),
    [shops],
  );
  const npcBySlug = useMemo(
    () => new Map(npcs.map((n) => [n.slug, n])),
    [npcs],
  );

  function getOpenStatus(locationSlug?: string): 'OPEN' | 'CLOSED' | 'ALWAYS' {
    if (!locationSlug) return 'ALWAYS';
    const shop = shopBySlug.get(locationSlug);
    if (!shop) return 'ALWAYS';
    if (
      shop.closedSeasons.includes(season) ||
      shop.closedWeekdays.includes(weekday)
    ) {
      return 'CLOSED';
    }
    return shop.closedWeekdays.length === 0 && shop.closedSeasons.length === 0
      ? 'ALWAYS'
      : 'OPEN';
  }

  const visiblePins = useMemo(() => {
    return HM64_MAP_PINS.filter((pin) => {
      if (filter === 'ALL') return true;
      if (filter === 'SHOP') return pin.category === 'SHOP';
      if (filter === 'FARM') return pin.category === 'FARM';
      if (filter === 'NATURE') return pin.category === 'NATURE';
      if (filter === 'POWER_BERRY') return Boolean(pin.hasPowerBerry);
      if (filter === 'BACHELORETTES') {
        return Boolean(pin.bacheloretteSlugs && pin.bacheloretteSlugs.length > 0);
      }
      return true;
    });
  }, [filter]);

  const selectedPin =
    HM64_MAP_PINS.find((p) => p.id === selectedPinId) ?? HM64_MAP_PINS[0];
  const selectedLocation = selectedPin.locationSlug
    ? locBySlug.get(selectedPin.locationSlug)
    : undefined;
  const selectedStatus = getOpenStatus(selectedPin.locationSlug);
  const selectedNpcs = selectedPin.npcSlugs
    .map((slug) => npcBySlug.get(slug))
    .filter((n): n is Npc => Boolean(n));

  return (
    <div className="space-y-5">
      {/* Interactive Controls Bar */}
      <div className="almanac-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: 'ALL', label: `ทุกจุด (${HM64_MAP_PINS.length})` },
                { key: 'SHOP', label: 'ร้านค้า' },
                { key: 'FARM', label: 'ฟาร์ม & ไร่' },
                { key: 'NATURE', label: 'ภูเขา & ชายหาด' },
                { key: 'POWER_BERRY', label: 'จุดเก็บ Power Berry' },
                { key: 'BACHELORETTES', label: 'จุดพบ 5 สาว' },
              ] as { key: MapZoneFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all ${
                  filter === f.key
                    ? 'bg-[#4e8d32] border-[#2f5414] text-white shadow-[2px_2px_0px_#2f5414]'
                    : 'bg-[#f5ecdc] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Live Day & Season Open/Closed Simulator */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[#765638]">เช็กร้านเปิด-ปิด:</span>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as CalendarSeason)}
              aria-label="เลือกฤดู"
              className="px-2.5 py-1.5 rounded-xl border-2 border-[#bfa27a] bg-white font-bold text-[#3b2614]"
            >
              {(['SPRING', 'SUMMER', 'FALL', 'WINTER'] as CalendarSeason[]).map(
                (s) => (
                  <option key={s} value={s}>
                    {SEASON_LABELS[s].th}
                  </option>
                ),
              )}
            </select>
            <select
              value={weekday}
              onChange={(e) => setWeekday(Number(e.target.value))}
              aria-label="เลือกวันในสัปดาห์"
              className="px-2.5 py-1.5 rounded-xl border-2 border-[#bfa27a] bg-white font-bold text-[#3b2614]"
            >
              {WEEKDAYS.map((w) => (
                <option key={w.idx} value={w.idx}>
                  วัน{w.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#765638] pt-1 border-t border-dashed border-[#d8c19e]">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4e8d32] inline-block" />
            เปิดให้บริการ (วัน{WEEKDAYS[weekday].label} • {SEASON_LABELS[season].th})
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-[#c93b3b] inline-block" />
            ปิดทำการวันนี้
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d99416] inline-block" />
            มี Power Berry ซ่อนอยู่
          </span>
          <span className="ml-auto hidden sm:inline">
            คลิกที่ปักหมุดใดก็ได้บนแผนที่เพื่อดูรายละเอียดและ NPC ประจำจุด
          </span>
        </div>
      </div>

      {/* Main Layout: Illustrated SVG Map + Side Detail Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Interactive SVG Storybook Map */}
        <div className="xl:col-span-8 almanac-card-deep p-3 sm:p-4 overflow-hidden">
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 900 580"
              className="w-full min-w-[640px] h-auto rounded-xl border-2 border-[#5c3d22]"
              role="img"
              aria-label="แผนที่หมู่บ้านฟลาวเวอร์บัด Harvest Moon 64 แบบ Interactive"
            >
              {/* Terrain Background */}
              <rect
                x="0"
                y="0"
                width="900"
                height="580"
                fill={season === 'WINTER' ? '#e7f1f6' : season === 'FALL' ? '#efe2c6' : '#e6eccd'}
              />

              {/* North Mountain Zone */}
              <path
                d="M0 0 H900 V175 Q680 198 460 175 Q240 155 0 180 Z"
                fill={season === 'WINTER' ? '#d3e5ef' : season === 'FALL' ? '#dfbe90' : '#c6dca4'}
              />

              {/* Mountain River & Pond */}
              <path
                d="M650 35 Q710 90 695 145 Q680 185 785 205 L900 205"
                fill="none"
                stroke={season === 'WINTER' ? '#a5cde3' : '#6cb4dc'}
                strokeWidth="22"
                strokeLinecap="round"
              />
              <ellipse
                cx="710"
                cy="118"
                rx="55"
                ry="26"
                fill={season === 'WINTER' ? '#bfe0f2' : '#58a8d6'}
                stroke="#3d7fa6"
                strokeWidth="2.5"
              />
              {/* Goddess Pond */}
              <ellipse
                cx="245"
                cy="92"
                rx="42"
                ry="20"
                fill="#67b7e1"
                stroke="#3d7fa6"
                strokeWidth="2"
              />

              {/* South-West Ocean & Beach */}
              <path
                d="M0 465 Q140 448 255 495 Q295 520 305 580 H0 Z"
                fill="#edd9a3"
              />
              <path
                d="M0 495 Q130 480 235 530 Q260 545 268 580 H0 Z"
                fill="#5da9dd"
              />
              {/* Beach Wooden Pier */}
              <rect
                x="130"
                y="505"
                width="68"
                height="16"
                rx="4"
                fill="#8b5a2b"
                stroke="#4c2e16"
                strokeWidth="2"
              />

              {/* Farm Zone Plot */}
              <rect
                x="78"
                y="196"
                width="225"
                height="122"
                rx="18"
                fill={season === 'WINTER' ? '#dce7ed' : '#d8c29d'}
                stroke="#8b6b49"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              {/* Green Ranch Zone */}
              <rect
                x="612"
                y="198"
                width="225"
                height="118"
                rx="18"
                fill={season === 'WINTER' ? '#dce7ed' : '#d4e2ae'}
                stroke="#6b8a42"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              {/* Vineyard Zone */}
              <rect
                x="58"
                y="358"
                width="195"
                height="96"
                rx="16"
                fill="#dcd0e6"
                stroke="#7a5b94"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              {/* Village Plaza Zone */}
              <rect
                x="300"
                y="326"
                width="545"
                height="228"
                rx="22"
                fill="#f5ecdc"
                stroke="#b89468"
                strokeWidth="2"
              />

              {/* Connecting Dirt Roads */}
              <g
                fill="none"
                stroke="#d6ba8c"
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M455 120 V465" />
                <path d="M200 258 H715" />
                <path d="M155 412 H375" />
                <path d="M165 412 V510" />
                <path d="M375 370 H645 L778 412" />
                <path d="M375 465 H650" />
                <path d="M245 92 L470 112 L710 118" />
              </g>

              {/* Zone Titles */}
              <g fontSize="13" fontWeight="700" fill="#4c2e16" opacity="0.72">
                <text x="24" y="28">MOON MOUNTAIN (ทิศเหนือ)</text>
                <text x="92" y="216">YOUR FARM (ตะวันตก)</text>
                <text x="630" y="218">GREEN RANCH (ตะวันออก)</text>
                <text x="72" y="378">VINEYARD</text>
                <text x="318" y="346">FLOWER BUD VILLAGE (หมู่บ้าน & จัตุรัส)</text>
                <text x="20" y="566" fill="#fffaf0">OCEAN & PIER</text>
              </g>

              {/* Compass Rose */}
              <g transform="translate(848, 48)">
                <circle r="24" fill="#fffaf0" stroke="#5c3d22" strokeWidth="2" />
                <text
                  x="0"
                  y="-9"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#9b2c4e"
                >
                  N
                </text>
                <text
                  x="0"
                  y="18"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#765638"
                >
                  S
                </text>
                <path d="M0 -6 L4 4 L0 2 L-4 4 Z" fill="#9b2c4e" />
              </g>

              {/* Interactive Pins */}
              {visiblePins.map((pin) => {
                const isSelected = pin.id === selectedPin.id;
                const status = getOpenStatus(pin.locationSlug);
                const statusColor =
                  status === 'CLOSED'
                    ? '#c93b3b'
                    : status === 'OPEN'
                      ? '#4e8d32'
                      : '#7b4f2b';

                return (
                  <g
                    key={pin.id}
                    transform={`translate(${pin.x}, ${pin.y})`}
                    onClick={() => setSelectedPinId(pin.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        r="26"
                        fill="rgba(245, 196, 81, 0.45)"
                        stroke="#5c3d22"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                    )}
                    <circle
                      r={isSelected ? 18 : 15}
                      fill={isSelected ? '#f5c451' : '#fffaf0'}
                      stroke="#4c2e16"
                      strokeWidth={isSelected ? 3 : 2.2}
                    />
                    <circle r="7" fill={statusColor} />

                    {/* Power Berry Gold Dot */}
                    {pin.hasPowerBerry && (
                      <circle
                        cx="13"
                        cy="-12"
                        r="5.5"
                        fill="#f5c451"
                        stroke="#5c3d22"
                        strokeWidth="1.5"
                      />
                    )}

                    {/* Label Pill */}
                    <g transform="translate(0, 26)">
                      <rect
                        x={-(pin.shortLabel.length * 3.8 + 12)}
                        y="-10"
                        width={pin.shortLabel.length * 7.6 + 24}
                        height="20"
                        rx="8"
                        fill={isSelected ? '#4c2e16' : 'rgba(255,250,240,0.94)'}
                        stroke="#5c3d22"
                        strokeWidth="1.4"
                      />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill={isSelected ? '#fffaf0' : '#3b2614'}
                      >
                        {pin.shortLabel}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Selected Location Inspector */}
        <div className="xl:col-span-4 almanac-card-deep p-5 space-y-4 self-start sticky top-32">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#f5c451] border-2 border-[#4c2e16] text-[#3b2614] flex items-center justify-center shrink-0">
                <PinIcon icon={selectedPin.icon} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#3b2614] leading-snug">
                  {selectedPin.titleTh}
                </h2>
                <div className="text-xs text-[#765638]">
                  {selectedPin.titleEn}
                </div>
              </div>
            </div>
          </div>

          {/* Open/Closed Status */}
          {selectedLocation && (
            <div
              className={`rounded-xl border-2 px-3.5 py-2.5 flex items-start gap-2 text-xs ${
                selectedStatus === 'CLOSED'
                  ? 'bg-[#fbe1e1] border-[#e09393] text-[#8e1b1b]'
                  : 'bg-[#e6f3d8] border-[#9fc478] text-[#2f5414]'
              }`}
            >
              {selectedStatus === 'CLOSED' ? (
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="font-bold">
                  {selectedStatus === 'CLOSED'
                    ? `ปิดทำการในวัน${WEEKDAYS[weekday].label} (${SEASON_LABELS[season].th})`
                    : `เปิดให้บริการในวัน${WEEKDAYS[weekday].label} (${SEASON_LABELS[season].th})`}
                </div>
                <div className="inline-flex items-center gap-1 opacity-90">
                  <Clock className="w-3 h-3" /> {selectedLocation.openHours} •{' '}
                  {selectedLocation.closedDays}
                </div>
              </div>
            </div>
          )}

          {/* Power Berries in this area */}
          {selectedPin.powerBerryNotes && selectedPin.powerBerryNotes.length > 0 && (
            <div className="rounded-xl bg-[#fef2cf] border-2 border-[#e5be63] p-3.5 space-y-1.5 text-xs">
              <div className="font-bold text-[#854d0e] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Power Berry ที่เก็บได้ในบริเวณนี้</span>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[#6d4013]">
                {selectedPin.powerBerryNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Highlights */}
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[#3b2614] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#4e8d32]" />
              <span>ไฮไลต์และสิ่งที่ทำได้</span>
            </div>
            <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#4a311b] leading-relaxed">
              {selectedPin.highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>

          {/* Services from DB Location */}
          {selectedLocation && selectedLocation.services.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-dashed border-[#d8c19e]">
              <div className="text-xs font-bold text-[#3b2614] flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#8f4f05]" />
                <span>บริการ & สินค้า ({selectedLocation.nameTh})</span>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs text-[#5c3d22]">
                {selectedLocation.services.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {/* NPCs found here */}
          {selectedNpcs.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-dashed border-[#d8c19e]">
              <div className="text-xs font-bold text-[#3b2614] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#9b2c4e]" />
                <span>NPC ที่พบประจำจุดนี้ ({selectedNpcs.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedNpcs.map((npc) => (
                  <Link
                    key={npc.id}
                    href={`/games/${gameSlug}/npcs/${npc.slug}`}
                    className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border transition-opacity hover:opacity-85 ${
                      npc.role === 'BACHELORETTE'
                        ? 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]'
                        : 'bg-[#f5ecdc] text-[#5c3d22] border-[#cfb289]'
                    }`}
                  >
                    {npc.role === 'BACHELORETTE' && (
                      <Heart className="w-3 h-3 fill-[#c94a6a]" />
                    )}
                    <span>{npc.nameTh}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Quick Jump Row */}
          <div className="pt-2 border-t border-dashed border-[#d8c19e] flex flex-wrap gap-2">
            <Link
              href={`/games/${gameSlug}/locations`}
              className="almanac-btn-cream px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>ตารางสถานที่ทั้งหมด</span>
            </Link>
            <Link
              href={`/games/${gameSlug}/calendar`}
              className="almanac-btn-cream px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1"
            >
              <SeasonIcon season={season} className="w-3.5 h-3.5" />
              <span>เปิดปฏิทิน 4 ฤดู</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Location Chip Directory (Mobile-Friendly) */}
      <div className="almanac-card p-4 space-y-2.5">
        <div className="text-xs font-bold text-[#5c3d22] flex items-center gap-1.5">
          <Trees className="w-4 h-4 text-[#4e8d32]" />
          <span>เลือกจุดบนแผนที่แบบด่วน (Quick Jump):</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {visiblePins.map((pin) => {
            const active = pin.id === selectedPin.id;
            const closed = getOpenStatus(pin.locationSlug) === 'CLOSED';
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedPinId(pin.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                  active
                    ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614]'
                    : closed
                      ? 'bg-[#fbe1e1]/60 border-[#e09393] text-[#8e1b1b]'
                      : 'bg-[#f5ecdc] border-[#cfb289] text-[#5c3d22] hover:border-[#5c3d22]'
                }`}
              >
                {pin.shortLabel}
                {closed ? ' (ปิด)' : ''}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PinIcon({ icon }: { icon: MapPinDef['icon'] }) {
  switch (icon) {
    case 'home':
      return <Home className="w-5 h-5" />;
    case 'shop':
      return <Store className="w-5 h-5" />;
    case 'tractor':
      return <Tractor className="w-5 h-5" />;
    case 'wine':
      return <Wine className="w-5 h-5" />;
    case 'waves':
      return <Waves className="w-5 h-5" />;
    case 'book':
      return <BookOpen className="w-5 h-5" />;
    case 'sparkles':
      return <Sparkles className="w-5 h-5" />;
    case 'fish':
      return <Fish className="w-5 h-5" />;
    default:
      return <Mountain className="w-5 h-5" />;
  }
}
