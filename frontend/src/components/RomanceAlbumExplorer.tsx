'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Circle,
  Crown,
  Gift,
  Heart,
  MapPin,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import type { Npc, Quest } from '@/types/wiki';
import { SEASON_LABELS, splitConditionItems } from '@/lib/labels';
import { NpcEmblemIcon, SeasonIcon } from '@/components/WikiIcons';

interface RomanceAlbumExplorerProps {
  gameSlug: string;
  npcs: Npc[];
  photoQuests: Quest[];
}

type HeartTierId = 'WHITE' | 'BLUE' | 'GREEN' | 'YELLOW' | 'PINK';

interface HeartTierInfo {
  id: HeartTierId;
  labelTh: string;
  labelEn: string;
  range: string;
  min: number;
  max: number;
  bg: string;
  border: string;
  text: string;
  dot: string;
  unlockNote: string;
}

const HEART_TIERS: HeartTierInfo[] = [
  {
    id: 'WHITE',
    labelTh: 'หัวใจสีขาว',
    labelEn: 'White Heart',
    range: '0 – 51',
    min: 0,
    max: 51,
    bg: 'bg-[#f8f5ef]',
    border: 'border-[#cfb289]',
    text: 'text-[#5c3d22]',
    dot: 'bg-[#e9dfd0] border-[#8b6b49]',
    unlockNote: 'ระดับเริ่มต้น — ทักทายทุกวันและเริ่มให้ของขวัญฟรีตามฤดู',
  },
  {
    id: 'BLUE',
    labelTh: 'หัวใจสีฟ้า',
    labelEn: 'Blue Heart',
    range: '52 – 102',
    min: 52,
    max: 102,
    bg: 'bg-[#e6f1fa]',
    border: 'border-[#6da1cf]',
    text: 'text-[#1c4b75]',
    dot: 'bg-[#4b92d6] border-[#1c4b75]',
    unlockNote: 'เริ่มสนิท — แสดงบทสนทนาพิเศษและเปิดเหตุการณ์ช่วงต้น (เช่น ขอความช่วยเหลือ)',
  },
  {
    id: 'GREEN',
    labelTh: 'หัวใจสีเขียว',
    labelEn: 'Green Heart',
    range: '103 – 153',
    min: 103,
    max: 153,
    bg: 'bg-[#e6f3d8]',
    border: 'border-[#5a9a3c]',
    text: 'text-[#2b5214]',
    dot: 'bg-[#4e8d32] border-[#2b5214]',
    unlockNote: 'ความรู้สึกดีมาก — ปลดล็อกอีเวนต์ความฝัน / วันป่วย / ชวนเที่ยวเทศกาลได้ง่ายขึ้น',
  },
  {
    id: 'YELLOW',
    labelTh: 'หัวใจสีเหลือง',
    labelEn: 'Yellow Heart',
    range: '154 – 204',
    min: 154,
    max: 204,
    bg: 'bg-[#fef4cf]',
    border: 'border-[#d6a229]',
    text: 'text-[#7c4905]',
    dot: 'bg-[#f5c451] border-[#8f4f05]',
    unlockNote: 'เกือบเต็ม! เตือนระวังคู่แข่งเริ่มขยับ หากยังไม่แต่งงานให้เร่งให้ของโปรดอีกนิด',
  },
  {
    id: 'PINK',
    labelTh: 'หัวใจสีชมพู',
    labelEn: 'Pink Heart',
    range: '205 – 255',
    min: 205,
    max: 255,
    bg: 'bg-[#fde7ee]',
    border: 'border-[#d86488]',
    text: 'text-[#8c1d40]',
    dot: 'bg-[#e55986] border-[#8c1d40]',
    unlockNote:
      'พร้อมขอแต่งงาน (ขนนกสีฟ้า) + ปลดล็อกรูปถ่ายอัลบั้มเฉพาะตัว (#11–#15) + ของขวัญวันเกิดช่องขวา! (เป้าหมายภรรยา Party Picture: 250+)',
  },
];

interface GirlDeepGuide {
  slug: string;
  colorTheme: string;
  badgeBg: string;
  photoSlug: string;
  photoNumber: number;
  photoWindow: string;
  photoRequirement: string;
  birthdayKeepsake: string;
  rivalSlug: string;
  rivalNameTh: string;
  rivalNotes: string;
  fastestTricks: string[];
  freeSeasonalGifts: {
    spring: string;
    summer: string;
    fall: string;
    winter: string;
  };
  scheduleSummary: string;
}

const FIVE_GIRLS_GUIDE: GirlDeepGuide[] = [
  {
    slug: 'maria',
    colorTheme: '#3a6ea5',
    badgeBg: 'bg-[#e3effa] text-[#214b7a] border-[#9dbfe3]',
    photoSlug: 'photo-11-maria-firefly',
    photoNumber: 11,
    photoWindow: 'ฤดูร้อน (1–30 Summer) — วันแดดออก / ไม่ติดเทศกาล',
    photoRequirement:
      'หัวใจสีชมพู + ยังไม่แต่งงาน + เข้าหาเธอตอนกลางวันจะชวนไปชมหิ่งห้อยบนภูเขาตอนค่ำ',
    birthdayKeepsake: 'จี้ทองคำ / ตุ๊กตาไม้ (Gold Pendant / Wooden Doll)',
    rivalSlug: 'harris',
    rivalNameTh: 'แฮร์ริส (Harris — บุรุษไปรษณีย์)',
    rivalNotes:
      'ถ้าไม่จีบมาเรียและสนิทกับแฮร์ริส แฮร์ริสจะส่งจดหมายและแต่งงานกับมาเรียในช่วงปีที่ 2–3',
    fastestTricks: [
      'กะหล่ำปลี (Cabbage — ฤดูใบไม้ผลิ) เป็นของโปรดอันดับ 1 เพิ่มแต้มสูงมาก',
      'ของฟรีหาง่าย: วัชพืช/สมุนไพร (Edible Herb), ปลา, หรือดอกไม้ป่าไม่ได้ชอบทุกคนเท่ากะหล่ำปลี — เก็บกะหล่ำปลีกับมะเขือม่วงไว้ให้เธอ',
      'ใช้เทคนิคกล่องดนตรี (Music Box): ขุดในฟาร์มแล้วให้ริคซ่อมฟรี แจกได้ทุกวัน!',
      'ระวัง: ห้องสมุดปิดตลอดฤดูร้อน! ช่วงฤดูร้อนให้ไปหามาเรียที่บ้านนายกเทศมนตรีหรือแถวโบสถ์แทน',
    ],
    freeSeasonalGifts: {
      spring: 'กะหล่ำปลี (ปลูกเอง), สมุนไพรกินได้, ดอกมูนดรอป',
      summer: 'ดอกพิงก์แคตมินต์, ผลไม้เมืองร้อน, นมวัว',
      fall: 'มะเขือม่วง, เห็ดป่า, องุ่นป่า',
      winter: 'นมวัว, ไข่, ปลาทะเล, กล่องดนตรีซ่อมแล้ว',
    },
    scheduleSummary:
      'ห้องสมุด (อังคาร–อาทิตย์ ยกเว้นฤดูร้อน) / บ้านนายกเทศมนตรี (วันจันทร์ & ฤดูร้อน) / โบสถ์',
  },
  {
    slug: 'popuri',
    colorTheme: '#c94c7a',
    badgeBg: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]',
    photoSlug: 'photo-15-popuri-blue-mist',
    photoNumber: 15,
    photoWindow: 'ฤดูร้อน (ต้องซื้อเมล็ด Blue Mist จากเธอวันที่ 25 ผลิ ปี 2+ แล้วปลูกบนเขาให้บาน!)',
    photoRequirement:
      'หัวใจสีชมพู + ยังไม่แต่งงาน + ซื้อเมล็ด Blue Mist แล้วปลูกตรงแปลงใกล้บ่อเทพธิดา รดน้ำทุกวันจนบานในฤดูร้อน',
    birthdayKeepsake: 'บุหงาหอมจากโปปุริ (Potpourri)',
    rivalSlug: 'gray',
    rivalNameTh: 'เกรย์ (Gray — พี่ชายของแอน)',
    rivalNotes:
      'หากปล่อยให้เกรย์สนิทกับเราแต่ไม่จีบโปปุริ เกรย์จะพาโปปุริแต่งงานที่ Green Ranch ช่วงปีที่ 2–3',
    fastestTricks: [
      'โปปุริชอบดอกไม้แทบทุกชนิด! เก็บดอกไม้ฟรีบนภูเขา/ฟาร์มให้ได้ทุกวันแบบไม่เสียเงิน',
      'ใช้ Dog Trick (อุ้มสุนัขไปโชว์ซ้ำๆ) เพิ่มแต้มความรักได้เร็วมาก!',
      'สตรอว์เบอร์รี (ปลูกในเรือนกระจก) และเค้ก/มะเขือเทศ เพิ่มหัวใจไวสุดๆ',
      'ห้ามพลาดวันซื้อเมล็ด Blue Mist ช่วงปลายฤดูใบไม้ผลิ ปี 2+ มิฉะนั้นจะอดได้รูป #15 ในปีนั้น',
    ],
    freeSeasonalGifts: {
      spring: 'ดอกมูนดรอป, เวรีเบอร์รี, สมุนไพรกินได้, ดอกไม้ป่า',
      summer: 'ดอกพิงก์แคตมินต์, มะเขือเทศ, ผลไม้เมืองร้อน',
      fall: 'ดอกไม้ป่า, เห็ดป่า, องุ่นป่า, วอลนัต',
      winter: 'สตรอว์เบอร์รี (เรือนกระจก), นมวัว, กล่องดนตรีซ่อมแล้ว, อุ้มสุนัขโชว์',
    },
    scheduleSummary: 'ร้านดอกไม้ (จันทร์–ศุกร์) / หน้าบ้านร้านดอกไม้ & ภูเขา (เสาร์–อาทิตย์)',
  },
  {
    slug: 'elli',
    colorTheme: '#d47c2a',
    badgeBg: 'bg-[#fde8d7] text-[#943d11] border-[#e3a87b]',
    photoSlug: 'photo-12-elli-moondrop',
    photoNumber: 12,
    photoWindow: 'ฤดูใบไม้ร่วง (วันที่ 9 Fall เป็นต้นไป — วันแดดออก / ไม่ติดเทศกาล)',
    photoRequirement:
      'หัวใจสีชมพู + ยังไม่แต่งงาน + เข้าหาเอลลี่จะชวนไปเก็บดอกไม้ทำยาบนภูเขาด้วยกัน',
    birthdayKeepsake: 'ผ้าเช็ดหน้าปักลาย / ดอกไม้ทับแห้ง (Embroidered Handkerchief)',
    rivalSlug: 'jeff',
    rivalNameTh: 'เจฟฟ์ (Jeff — เจ้าของร้านเบเกอรี่)',
    rivalNotes:
      'หากไม่จีบเอลลี่และเจฟฟ์สนิทกับเรา ทั้งคู่จะแต่งงานกันที่ร้านเบเกอรี่',
    fastestTricks: [
      'เอลลี่ชอบ ปลาทุกขนาด (โดยเฉพาะปลาใหญ่ 180G), ไข่ไก่ (Egg), และนมวัว (Milk) มาก!',
      'ตกปลาฟรีจากแม่น้ำหรือบึงบนภูเขามามอบให้ได้ทุกวัน คุ้มค่าและหัวใจขึ้นเร็วมาก',
      'อย่าลืมเก็บสูตร Walnut Cake จากคุณยายเอลเลนตั้งแต่ปี 1 และระวังอีเวนต์คุณยายในฤดูใบไม้ผลิ ปี 2!',
      'หลังรับเบ็ดจากเกร็กวันแรก เอาปลาไปแจกเอลลี่ที่ร้านเบเกอรี่ (ปิดวันจันทร์ — วันจันทร์ไปหาที่ภูเขา/บึงตกปลา)',
    ],
    freeSeasonalGifts: {
      spring: 'ปลาทุกขนาด, ไข่ไก่, นมวัว, เวรีเบอร์รี, ดอกมูนดรอป',
      summer: 'ปลาทุกขนาด, ไข่ไก่, นมวัว, ข้าวโพด, มะเขือเทศ',
      fall: 'ปลาใหญ่, ไข่ไก่, นมวัว, เห็ดป่า, วอลนัต',
      winter: 'ปลาทะเล (ตกที่ท่าเรือ), ไข่ไก่, นมวัว, กล่องดนตรีซ่อมแล้ว',
    },
    scheduleSummary: 'ร้านเบเกอรี่ (อังคาร–อาทิตย์) / ภูเขา & บึงตกปลา (วันจันทร์)',
  },
  {
    slug: 'ann',
    colorTheme: '#4e8d32',
    badgeBg: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
    photoSlug: 'photo-13-ann-pika-bunny',
    photoNumber: 13,
    photoWindow: 'ฤดูหนาว (1–30 Winter — วันแดดออก / หิมะไม่ตก / ไม่ติดเทศกาล)',
    photoRequirement:
      'หัวใจสีชมพู + ยังไม่แต่งงาน + เข้าหาแอนจะชวนขึ้นภูเขาไปดูกระต่ายหิมะ Pika Bunny',
    birthdayKeepsake: 'ถุงเท้าถักไหมพรมจากแอน (Hand-Knit Socks)',
    rivalSlug: 'cliff',
    rivalNameTh: 'คลิฟฟ์ (Cliff — นักเดินทางพเนจร)',
    rivalNotes:
      'ระวัง! ถ้าไม่เป็นเพื่อนกับคลิฟฟ์ คลิฟฟ์อาจย้ายออกจากเมืองในฤดูหนาว — แต่ถ้าสนิทและเราไม่จีบแอน ทั้งคู่จะแต่งงานกัน',
    fastestTricks: [
      'แอนชอบ ขนแกะ (Wool), ข้าวโพด (Corn), มันฝรั่ง (Potato), และเห็ดป่า (Mushroom) มาก',
      'ใช้ Dog Trick (อุ้มสุนัขไปโชว์) หรือพกกล่องดนตรีซ่อมแล้วมาให้ทุกวัน หัวใจพุ่งเร็วมาก!',
      'ช่วงฤดูใบไม้ผลิแจกมันฝรั่งกับเวรีเบอร์รี ฤดูร้อนแจกข้าวโพด ฤดูใบไม้ร่วงแจกเห็ดป่าฟรีบนภูเขา',
      'แอนช่วยดูแลสัตว์ที่ Green Ranch — แวะคุยตอนไปรับลูกม้าฟรีในฤดูใบไม้ผลิปี 1 ได้เลย',
    ],
    freeSeasonalGifts: {
      spring: 'มันฝรั่ง, เวรีเบอร์รี, ไข่ไก่, อุ้มสุนัขโชว์',
      summer: 'ข้าวโพด, ผลไม้เมืองร้อน, นมวัว, ขนแกะ',
      fall: 'เห็ดป่า, องุ่นป่า, วอลนัต, ขนแกะ',
      winter: 'ขนแกะ, ไข่ไก่, กล่องดนตรีซ่อมแล้ว, อุ้มสุนัขโชว์',
    },
    scheduleSummary: 'ฟาร์ม Green Ranch (ศุกร์–พุธ) / จัตุรัสหมู่บ้าน & ภูเขา (วันพฤหัสบดี)',
  },
  {
    slug: 'karen',
    colorTheme: '#8f4f05',
    badgeBg: 'bg-[#fef2cf] text-[#8f4f05] border-[#e5be63]',
    photoSlug: 'photo-14-karen-kiefu',
    photoNumber: 14,
    photoWindow: 'ฤดูใบไม้ร่วง (วันที่ 7 Fall เป็นต้นไป — วันแดดออก / ไม่ติดเทศกาล)',
    photoRequirement:
      'หัวใจสีชมพู + ยังไม่แต่งงาน + ฟื้นฟูต้นองุ่นแล้ว (หรือก่อนย้ายออก) จะชวนไปดูภูติ Kiefu Fairies ที่ไร่องุ่นตอนค่ำ',
    birthdayKeepsake: 'กำไลนำโชคจากคาเรน (Lucky Bracelet)',
    rivalSlug: 'kai',
    rivalNameTh: 'ไค (Kai — ผู้ช่วยไร่องุ่น)',
    rivalNotes:
      'คำเตือนสำคัญ! ถ้าไม่ทำเควสต์กอบกู้ต้นองุ่น (Door to Heaven) หรือไม่จีบคาเรน เธออาจย้ายออกจากเมืองถาวร หรือแต่งงานกับไค',
    fastestTricks: [
      'คาเรนรักสุนัขสุดๆ! เทคนิค Dog Trick (อุ้มสุนัขไปโชว์หน้าเธอซ้ำๆ) สามารถปั่นหัวใจคาเรนขึ้นชมพูได้เร็วที่สุดในเกม!',
      'ของโปรดอันดับ 1: ไวน์ (Wine — ซื้อที่บาร์ 300G), องุ่นป่า (Wild Grapes — ฟรีในฤดูใบไม้ร่วง!), และเวรีเบอร์รี',
      'อย่าลืมทำเควสต์ฟื้นฟูต้นองุ่น (Door to Heaven) ภายในปี 1–2 ด้วยการสนิทกับดยุค (ให้เวรีเบอร์รี) เพื่อไม่ให้คาเรนออกจากเมือง',
      'ตอนกลางวันคาเรนมักอยู่ไร่องุ่นหรือชายหาด ส่วนตอนค่ำ 18:00+ มักอยู่ที่บาร์ (ปิดวันอาทิตย์)',
    ],
    freeSeasonalGifts: {
      spring: 'เวรีเบอร์รี, อุ้มสุนัขโชว์ (ได้ผลดีสุด!)',
      summer: 'ผลไม้เมืองร้อน, อุ้มสุนัขโชว์, มะเขือเทศ',
      fall: 'องุ่นป่า (โปรดมาก!), เวรีเบอร์รี, เห็ดป่า',
      winter: 'ไวน์ (บาร์), กล่องดนตรีซ่อมแล้ว, อุ้มสุนัขโชว์',
    },
    scheduleSummary: 'ไร่องุ่น / ชายหาด (กลางวัน) / บาร์หมู่บ้าน (18:00–24:00 น. จันทร์–เสาร์)',
  },
];

const GIRL_PHOTO_SLUGS = new Set([
  'photo-11-maria-firefly',
  'photo-12-elli-moondrop',
  'photo-13-ann-pika-bunny',
  'photo-14-karen-kiefu',
  'photo-15-popuri-blue-mist',
]);

const FESTIVAL_PHOTO_SLUGS = new Set([
  'photo-02-planting-king',
  'photo-03-horse-race',
  'photo-04-cow-festival',
  'photo-05-dog-race',
  'photo-06-swim-meet',
]);

interface RomanceProgressState {
  hearts: Record<string, HeartTierId>;
  keepsakes: Record<string, boolean>;
}

const DEFAULT_ROMANCE_STATE: RomanceProgressState = {
  hearts: {
    maria: 'WHITE',
    popuri: 'WHITE',
    elli: 'WHITE',
    ann: 'WHITE',
    karen: 'WHITE',
  },
  keepsakes: {},
};

export function RomanceAlbumExplorer({
  gameSlug,
  npcs,
  photoQuests,
}: RomanceAlbumExplorerProps) {
  const [activeTab, setActiveTab] = useState<'GIRLS' | 'COMPARE' | 'ALBUM' | 'HEARTS'>('GIRLS');
  const [selectedGirlSlug, setSelectedGirlSlug] = useState<string>('maria');
  const [albumFilter, setAlbumFilter] = useState<'ALL' | 'GIRLS' | 'FESTIVAL' | 'LIFE' | 'MISSABLE'>('ALL');
  const [simPoints, setSimPoints] = useState<number>(205);

  const [completedQuestIds, setCompletedQuestIds] = useState<Record<string, boolean>>({});
  const [romanceState, setRomanceState] = useState<RomanceProgressState>(DEFAULT_ROMANCE_STATE);

  const checklistStorageKey = `wiki-moon-checklist-${gameSlug}`;
  const romanceStorageKey = `wiki-moon-hm64-romance`;

  useEffect(() => {
    try {
      const savedChecklist = window.localStorage.getItem(checklistStorageKey);
      if (savedChecklist) {
        setCompletedQuestIds(JSON.parse(savedChecklist) as Record<string, boolean>);
      }
      const savedRomance = window.localStorage.getItem(romanceStorageKey);
      if (savedRomance) {
        const parsed = JSON.parse(savedRomance) as Partial<RomanceProgressState>;
        setRomanceState({
          hearts: { ...DEFAULT_ROMANCE_STATE.hearts, ...(parsed.hearts ?? {}) },
          keepsakes: parsed.keepsakes ?? {},
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [checklistStorageKey, romanceStorageKey]);

  function togglePhotoQuest(id: string) {
    setCompletedQuestIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(checklistStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  function setGirlHeart(slug: string, tier: HeartTierId) {
    setRomanceState((prev) => {
      const next: RomanceProgressState = {
        ...prev,
        hearts: { ...prev.hearts, [slug]: tier },
      };
      try {
        window.localStorage.setItem(romanceStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function toggleKeepsake(slug: string) {
    setRomanceState((prev) => {
      const next: RomanceProgressState = {
        ...prev,
        keepsakes: { ...prev.keepsakes, [slug]: !prev.keepsakes[slug] },
      };
      try {
        window.localStorage.setItem(romanceStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  const npcBySlug = useMemo(() => {
    const map: Record<string, Npc> = {};
    for (const n of npcs) map[n.slug] = n;
    return map;
  }, [npcs]);

  const photoBySlug = useMemo(() => {
    const map: Record<string, Quest> = {};
    for (const q of photoQuests) map[q.slug] = q;
    return map;
  }, [photoQuests]);

  const sortedPhotos = useMemo(() => {
    return [...photoQuests].sort((a, b) => a.slug.localeCompare(b.slug));
  }, [photoQuests]);

  const totalPhotosCollected = useMemo(
    () => sortedPhotos.filter((q) => completedQuestIds[q.id]).length,
    [sortedPhotos, completedQuestIds],
  );

  const girlPhotosCollected = useMemo(
    () =>
      sortedPhotos.filter(
        (q) => GIRL_PHOTO_SLUGS.has(q.slug) && completedQuestIds[q.id],
      ).length,
    [sortedPhotos, completedQuestIds],
  );

  const keepsakesCollected = useMemo(
    () =>
      FIVE_GIRLS_GUIDE.filter((g) => romanceState.keepsakes[g.slug]).length,
    [romanceState.keepsakes],
  );

  const activeGirlGuide = useMemo(
    () => FIVE_GIRLS_GUIDE.find((g) => g.slug === selectedGirlSlug) ?? FIVE_GIRLS_GUIDE[0],
    [selectedGirlSlug],
  );
  const activeGirlNpc = npcBySlug[activeGirlGuide.slug];
  const activeGirlPhoto = photoBySlug[activeGirlGuide.photoSlug];

  const simTier = useMemo(
    () =>
      HEART_TIERS.find((t) => simPoints >= t.min && simPoints <= t.max) ??
      HEART_TIERS[0],
    [simPoints],
  );

  const filteredPhotos = useMemo(() => {
    return sortedPhotos.filter((q) => {
      if (albumFilter === 'GIRLS') return GIRL_PHOTO_SLUGS.has(q.slug);
      if (albumFilter === 'FESTIVAL') return FESTIVAL_PHOTO_SLUGS.has(q.slug);
      if (albumFilter === 'LIFE') {
        return !GIRL_PHOTO_SLUGS.has(q.slug) && !FESTIVAL_PHOTO_SLUGS.has(q.slug);
      }
      if (albumFilter === 'MISSABLE') return q.missable;
      return true;
    });
  }, [sortedPhotos, albumFilter]);

  return (
    <div className="space-y-6">
      {/* Top Progress & Pre-Marriage Guard Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 almanac-card p-5 bg-[#fde7ee]/60 border-[#d86488] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm text-[#8c1d40]">
              <Camera className="w-4 h-4" />
              <span>ความคืบหน้าอัลบั้มรูป (ซิงก์กับ Checklist)</span>
            </div>
            <span className="font-bold text-sm text-[#8c1d40]">
              {totalPhotosCollected} / {sortedPhotos.length || 16} รูป
            </span>
          </div>
          <div className="h-3 rounded-full bg-[#fffaf0] border border-[#d86488] overflow-hidden">
            <div
              className="h-full bg-[#d86488] transition-all"
              style={{
                width: `${sortedPhotos.length ? Math.round((totalPhotosCollected / sortedPhotos.length) * 100) : 0}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#73233d]">
            <span>
              รูป 5 สาวก่อนแต่งงาน: <strong>{girlPhotosCollected}/5</strong>
            </span>
            <span>•</span>
            <span>
              ของที่ระลึกวันเกิด 5 สาว: <strong>{keepsakesCollected}/5</strong>
            </span>
          </div>
        </div>

        <div
          className={`lg:col-span-7 almanac-card p-5 border-2 ${
            girlPhotosCollected === 5
              ? 'bg-[#e6f3d8]/80 border-[#4e8d32]'
              : 'bg-[#fef2cf]/80 border-[#d6a229]'
          }`}
        >
          <div className="flex items-start gap-3">
            {girlPhotosCollected === 5 ? (
              <CheckCircle2 className="w-5 h-5 text-[#2f5414] shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-[#8f4f05] shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div
                className={`font-bold text-sm ${
                  girlPhotosCollected === 5 ? 'text-[#2f5414]' : 'text-[#7c4905]'
                }`}
              >
                {girlPhotosCollected === 5
                  ? 'ปลอดภัยแล้ว! คุณเก็บอัลบั้มรูป 5 สาวครบทั้ง 5 ใบแล้ว พร้อมขอแต่งงานได้ทันที'
                  : `คำเตือนก่อนขอแต่งงานด้วยขนนกสีฟ้า! (ยังขาดรูปสาวๆ อีก ${5 - girlPhotosCollected} ใบ)`}
              </div>
              <p className="text-xs text-[#5c3d22] leading-relaxed">
                ใน Harvest Moon 64 ทันทีที่คุณ<strong>แต่งงาน</strong> อีเวนต์รูปถ่ายเฉพาะตัวของสาวอีก 4 คนที่เหลือ (#11–#15)
                และของที่ระลึกวันเกิดช่องขวาจากสาวคนอื่นจะ<strong>ไม่สามารถปลดล็อกได้อีกตลอดเกม</strong> —
                หากตั้งเป้าเก็บอัลบั้มครบ 16/16 ใบ ให้ปั้นหัวใจทั้ง 5 สาวเป็นสีชมพูและเก็บรูป #11–#15 ให้ครบก่อนยื่นขนนกสีฟ้า!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="almanac-card p-2 flex flex-wrap gap-2 bg-[#f5ecdc]">
        {[
          { id: 'GIRLS' as const, label: 'เจาะลึก 5 สาว & คู่แข่ง', icon: Heart },
          { id: 'COMPARE' as const, label: 'ตารางเทียบ 5 สาว & ของฟรี 4 ฤดู', icon: Users },
          { id: 'ALBUM' as const, label: `อัลบั้มรูปครบ ${sortedPhotos.length || 16} ใบ (Checklist)`, icon: Camera },
          { id: 'HEARTS' as const, label: 'ระบบแต้มหัวใจ 0–255 & ตัวติดตาม', icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                active
                  ? 'bg-[#4e8d32] text-white border-2 border-[#2f5414]'
                  : 'bg-[#fffaf0] text-[#5c3d22] border-2 border-[#cfb289] hover:border-[#5c3d22]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DEEP DIVE 5 BACHELORETTES */}
      {activeTab === 'GIRLS' && (
        <div className="space-y-5">
          {/* Girl Selector Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {FIVE_GIRLS_GUIDE.map((g) => {
              const npc = npcBySlug[g.slug];
              const isSelected = g.slug === activeGirlGuide.slug;
              const heartId = romanceState.hearts[g.slug] ?? 'WHITE';
              const heartInfo = HEART_TIERS.find((h) => h.id === heartId) ?? HEART_TIERS[0];
              const pQuest = photoBySlug[g.photoSlug];
              const gotPhoto = pQuest ? Boolean(completedQuestIds[pQuest.id]) : false;

              return (
                <button
                  key={g.slug}
                  type="button"
                  onClick={() => setSelectedGirlSlug(g.slug)}
                  className={`almanac-card p-3.5 text-left transition-all ${
                    isSelected
                      ? 'ring-2 ring-[#4e8d32] bg-[#fef9ec] border-[#4e8d32]'
                      : 'hover:border-[#5c3d22] bg-[#fffaf0]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-[#fde7ee] border-2 border-[#5c3d22] flex items-center justify-center overflow-hidden shrink-0">
                      {npc?.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={npc.imageUrl}
                          alt={npc.nameEn}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <NpcEmblemIcon slug={g.slug} role="BACHELORETTE" className="w-5 h-5 text-[#9b2c4e]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#3b2614] truncate">
                        {npc?.nameTh ?? g.slug}
                      </div>
                      <div className="text-[11px] text-[#765638] truncate">
                        {npc?.nameEn ?? ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-semibold ${heartInfo.bg} ${heartInfo.border} ${heartInfo.text}`}>
                      <span className={`w-2 h-2 rounded-full border ${heartInfo.dot}`} />
                      {heartInfo.labelTh.replace('หัวใจสี', '')}
                    </span>
                    <span
                      className={`font-bold ${
                        gotPhoto ? 'text-[#2f5414]' : 'text-[#8f4f05]'
                      }`}
                    >
                      {gotPhoto ? `รูป #${g.photoNumber} แล้ว` : `รูป #${g.photoNumber}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Girl Detail Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Profile + Heart Control + Pre-Marriage Checklist */}
            <div className="lg:col-span-5 space-y-4">
              <div className="almanac-card-deep p-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-20 h-20 rounded-2xl bg-[#fde7ee] border-2 border-[#5c3d22] flex items-center justify-center overflow-hidden shrink-0">
                    {activeGirlNpc?.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeGirlNpc.imageUrl}
                        alt={activeGirlNpc.nameEn}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <NpcEmblemIcon slug={activeGirlGuide.slug} role="BACHELORETTE" className="w-8 h-8 text-[#9b2c4e]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-[#3b2614]">
                        {activeGirlNpc?.nameTh ?? activeGirlGuide.slug}
                      </h2>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${activeGirlGuide.badgeBg}`}>
                        {activeGirlNpc?.nameEn}
                      </span>
                    </div>
                    {activeGirlNpc?.birthdaySeason && activeGirlNpc?.birthdayDay && (
                      <div className="flex items-center gap-1.5 text-xs text-[#765638] mt-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#9b2c4e]" />
                        <span>
                          วันเกิด: วันที่ {activeGirlNpc.birthdayDay}{' '}
                          {SEASON_LABELS[activeGirlNpc.birthdaySeason].th}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-xs text-[#765638] mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#4e8d32] shrink-0" />
                      <span>{activeGirlGuide.scheduleSummary}</span>
                    </div>
                  </div>
                </div>

                {activeGirlNpc?.description && (
                  <p className="text-xs text-[#5c3d22] leading-relaxed bg-[#f5ecdc] rounded-xl p-3 border border-[#dcc29c]">
                    {activeGirlNpc.description}
                  </p>
                )}

                {/* Interactive Heart Level Picker for this Girl */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#3b2614]">
                    บันทึกระดับหัวใจปัจจุบันของคุณกับ {activeGirlNpc?.nameTh}:
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {HEART_TIERS.map((tier) => {
                      const active = (romanceState.hearts[activeGirlGuide.slug] ?? 'WHITE') === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setGirlHeart(activeGirlGuide.slug, tier.id)}
                          className={`px-2 py-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                            active
                              ? `${tier.bg} ${tier.border} ${tier.text} ring-2 ring-[#5c3d22]`
                              : 'bg-[#fffaf0] border-[#dcc29c] text-[#765638] hover:border-[#5c3d22]'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded-full border-2 ${tier.dot}`} />
                          <span>{tier.labelTh.replace('หัวใจสี', '')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Personal Photo & Birthday Keepsake Checkboxes */}
                <div className="space-y-2 pt-2 border-t border-dashed border-[#d7be98]">
                  {activeGirlPhoto && (
                    <button
                      type="button"
                      onClick={() => togglePhotoQuest(activeGirlPhoto.id)}
                      className={`w-full flex items-start gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                        completedQuestIds[activeGirlPhoto.id]
                          ? 'bg-[#e6f3d8] border-[#4e8d32]'
                          : 'bg-[#fffaf0] border-[#cfb289] hover:border-[#5c3d22]'
                      }`}
                    >
                      {completedQuestIds[activeGirlPhoto.id] ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2f5414] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#8b6b49] shrink-0 mt-0.5" />
                      )}
                      <div className="text-xs">
                        <div className="font-bold text-[#3b2614]">
                          รูปถ่ายอัลบั้ม #{activeGirlGuide.photoNumber}/16 (เก็บก่อนแต่งงาน!)
                        </div>
                        <div className="text-[#5c3d22] mt-0.5">
                          <strong>ช่วงเวลา:</strong> {activeGirlGuide.photoWindow}
                        </div>
                        <div className="text-[#765638] mt-0.5">
                          {activeGirlGuide.photoRequirement}
                        </div>
                      </div>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleKeepsake(activeGirlGuide.slug)}
                    className={`w-full flex items-start gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                      romanceState.keepsakes[activeGirlGuide.slug]
                        ? 'bg-[#e6f3d8] border-[#4e8d32]'
                        : 'bg-[#fffaf0] border-[#cfb289] hover:border-[#5c3d22]'
                    }`}
                  >
                    {romanceState.keepsakes[activeGirlGuide.slug] ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2f5414] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#8b6b49] shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs">
                      <div className="font-bold text-[#3b2614]">
                        ของที่ระลึกวันเกิดช่องขวา: {activeGirlGuide.birthdayKeepsake}
                      </div>
                      <div className="text-[#765638] mt-0.5">
                        รับได้ในวันเกิดของเรา (วันที่ 25) เมื่อมีหัวใจสีชมพูและยังไม่แต่งงาน
                      </div>
                    </div>
                  </button>
                </div>

                {/* Rival Warning Box */}
                <div className="rounded-xl bg-[#fef2cf] border border-[#d6a229] p-3 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-[#8f4f05]">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>คู่แข่งหัวใจ: {activeGirlGuide.rivalNameTh}</span>
                  </div>
                  <p className="text-[#5c3d22] leading-relaxed">
                    {activeGirlGuide.rivalNotes}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Fastest Tricks + Seasonal Free Gifts + Real DB Preferences */}
            <div className="lg:col-span-7 space-y-4">
              {/* Fastest Heart Tricks */}
              <div className="almanac-card p-5 space-y-3">
                <div className="flex items-center gap-2 font-bold text-base text-[#3b2614]">
                  <Sparkles className="w-4 h-4 text-[#4e8d32]" />
                  <span>สูตรเร่งหัวใจสีชมพูไวที่สุด — {activeGirlNpc?.nameTh}</span>
                </div>
                <ul className="space-y-2">
                  {activeGirlGuide.fastestTricks.map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#4c2e16] bg-[#fffaf0] border border-[#e3cfa8] rounded-xl p-3"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#4e8d32] text-white font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Free Gifts by 4 Seasons */}
              <div className="almanac-card p-5 space-y-3">
                <div className="flex items-center gap-2 font-bold text-base text-[#3b2614]">
                  <Gift className="w-4 h-4 text-[#9b2c4e]" />
                  <span>ของขวัญหาง่าย / ของฟรีแนะนำครบทั้ง 4 ฤดู</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      { key: 'spring', season: 'SPRING', text: activeGirlGuide.freeSeasonalGifts.spring },
                      { key: 'summer', season: 'SUMMER', text: activeGirlGuide.freeSeasonalGifts.summer },
                      { key: 'fall', season: 'FALL', text: activeGirlGuide.freeSeasonalGifts.fall },
                      { key: 'winter', season: 'WINTER', text: activeGirlGuide.freeSeasonalGifts.winter },
                    ] as const
                  ).map((s) => (
                    <div
                      key={s.key}
                      className="rounded-xl bg-[#f5ecdc] border border-[#d7be98] p-3 space-y-1"
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs text-[#3b2614]">
                        <SeasonIcon season={s.season} className="w-3.5 h-3.5 text-[#4e8d32]" />
                        <span>{SEASON_LABELS[s.season].th}</span>
                      </div>
                      <p className="text-xs text-[#5c3d22] leading-relaxed">{s.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real DB Item Preferences */}
              {activeGirlNpc?.preferences && activeGirlNpc.preferences.length > 0 && (
                <div className="almanac-card p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-base text-[#3b2614]">
                      <BookOpen className="w-4 h-4 text-[#8f4f05]" />
                      <span>รายการของที่ชอบ / เกลียดจากฐานข้อมูล</span>
                    </div>
                    <Link
                      href={`/games/${gameSlug}/npcs?q=${encodeURIComponent(activeGirlNpc.nameEn)}`}
                      className="text-xs font-bold text-[#4e8d32] hover:underline"
                    >
                      เปิดโปรไฟล์เต็ม →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeGirlNpc.preferences.map((pref) => {
                      const badge =
                        pref.level === 'LOVE'
                          ? 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]'
                          : pref.level === 'LIKE'
                            ? 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]'
                            : 'bg-[#f3e4e4] text-[#8c2323] border-[#d8a1a1]';
                      const label =
                        pref.level === 'LOVE'
                          ? 'รักมาก'
                          : pref.level === 'LIKE'
                            ? 'ชอบ'
                            : 'ไม่ชอบ/เกลียด';
                      return (
                        <div
                          key={pref.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#fffaf0] border border-[#e3cfa8] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#3b2614] truncate">
                              {pref.item?.nameTh ?? 'ไอเทม'}
                            </div>
                            <div className="text-[11px] text-[#765638] truncate">
                              {pref.item?.nameEn}
                              {pref.note ? ` • ${pref.note}` : ''}
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full border font-bold text-[10px] shrink-0 ${badge}`}>
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SIDE-BY-SIDE COMPARISON TABLE */}
      {activeTab === 'COMPARE' && (
        <div className="almanac-card overflow-hidden">
          <div className="bg-[#7b4f2b] px-5 py-3.5 border-b-2 border-[#4c2e16] text-[#fff8eb] font-bold text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-[#f5c451]" />
            <span>ตารางเทียบข้อมูล 5 สาวครบจบในหน้าเดียว (วันเกิด / คู่แข่ง / รูปก่อนแต่งงาน / ของฟรี 4 ฤดู)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-[#efe2ca] text-[#3b2614] border-b-2 border-[#cfb289]">
                  <th className="p-3 font-bold whitespace-nowrap">สาวที่จีบได้</th>
                  <th className="p-3 font-bold whitespace-nowrap">วันเกิด</th>
                  <th className="p-3 font-bold whitespace-nowrap">คู่แข่ง</th>
                  <th className="p-3 font-bold min-w-[200px]">อัลบั้มรูปก่อนแต่งงาน</th>
                  <th className="p-3 font-bold min-w-[180px]">ของฟรี/หาง่ายแนะนำ</th>
                  <th className="p-3 font-bold min-w-[160px]">ของขวัญวันเกิดช่องขวา</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6d5b8] bg-[#fffaf0]">
                {FIVE_GIRLS_GUIDE.map((g) => {
                  const npc = npcBySlug[g.slug];
                  return (
                    <tr key={g.slug} className="hover:bg-[#fef9ec]">
                      <td className="p-3 align-top">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGirlSlug(g.slug);
                            setActiveTab('GIRLS');
                          }}
                          className="font-bold text-[#3b2614] hover:text-[#4e8d32] hover:underline text-left"
                        >
                          <div>{npc?.nameTh ?? g.slug}</div>
                          <div className="text-[11px] text-[#765638] font-normal">
                            {npc?.nameEn}
                          </div>
                        </button>
                      </td>
                      <td className="p-3 align-top whitespace-nowrap text-[#5c3d22] font-semibold">
                        {npc?.birthdaySeason && npc?.birthdayDay
                          ? `${npc.birthdayDay} ${SEASON_LABELS[npc.birthdaySeason].th}`
                          : '-'}
                      </td>
                      <td className="p-3 align-top text-[#5c3d22]">{g.rivalNameTh}</td>
                      <td className="p-3 align-top text-[#5c3d22]">
                        <div className="font-bold text-[#8c1d40]">รูป #{g.photoNumber}/16</div>
                        <div>{g.photoWindow}</div>
                      </td>
                      <td className="p-3 align-top text-[#5c3d22] space-y-1">
                        <div>
                          <strong>ผลิ:</strong> {g.freeSeasonalGifts.spring}
                        </div>
                        <div>
                          <strong>ร้อน:</strong> {g.freeSeasonalGifts.summer}
                        </div>
                        <div>
                          <strong>ร่วง:</strong> {g.freeSeasonalGifts.fall}
                        </div>
                        <div>
                          <strong>หนาว:</strong> {g.freeSeasonalGifts.winter}
                        </div>
                      </td>
                      <td className="p-3 align-top text-[#5c3d22]">{g.birthdayKeepsake}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ALL 16 PHOTOS ALBUM CHECKLIST */}
      {activeTab === 'ALBUM' && (
        <div className="space-y-4">
          <div className="almanac-card p-4 flex flex-wrap items-center justify-between gap-3 bg-[#fffaf0]">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'ALL' as const, label: `ทั้งหมด (${sortedPhotos.length})` },
                { id: 'GIRLS' as const, label: 'รูป 5 สาวก่อนแต่งงาน (5)' },
                { id: 'FESTIVAL' as const, label: 'เทศกาล & แข่งขัน (5)' },
                { id: 'LIFE' as const, label: 'ชีวิตครอบครัว & ปีที่ 3 (6)' },
                { id: 'MISSABLE' as const, label: 'พลาดแล้วพลาดเลย (Missable)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAlbumFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    albumFilter === f.id
                      ? 'bg-[#7b4f2b] text-[#fff8eb] border-[#4c2e16]'
                      : 'bg-[#f5ecdc] text-[#5c3d22] border-[#cfb289] hover:border-[#5c3d22]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <Link
              href={`/games/${gameSlug}/tools`}
              className="text-xs font-bold text-[#4e8d32] hover:underline inline-flex items-center gap-1"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>ไปหน้าประเมินฉากจบ Party Picture (#16) →</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPhotos.map((q) => {
              const done = Boolean(completedQuestIds[q.id]);
              const isGirlPhoto = GIRL_PHOTO_SLUGS.has(q.slug);
              const condList = splitConditionItems(q.conditions);

              return (
                <div
                  key={q.id}
                  className={`almanac-card p-4 transition-colors ${
                    done ? 'bg-[#e6f3d8]/75 border-[#4e8d32]' : 'bg-[#fffaf0]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => togglePhotoQuest(q.id)}
                      className="mt-0.5 shrink-0"
                      aria-label={`ติ๊กเก็บ ${q.titleTh}`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-[#2f5414]" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#8b6b49] hover:text-[#4e8d32]" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3
                          className={`font-bold text-sm ${
                            done ? 'text-[#2f5414] line-through' : 'text-[#3b2614]'
                          }`}
                        >
                          {q.titleTh}
                        </h3>
                        {isGirlPhoto && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fde7ee] text-[#9b2c4e] border border-[#e8a8bd]">
                            ต้องเก็บก่อนแต่งงาน
                          </span>
                        )}
                        {q.missable && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fef2cf] text-[#8f4f05] border border-[#e5be63]">
                            พลาดได้
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#765638]">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <SeasonIcon season={q.season} className="w-3.5 h-3.5 text-[#4e8d32]" />
                          {SEASON_LABELS[q.season].th}
                          {q.day ? ` • ${q.day}` : ''}
                        </span>
                        {q.location && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {q.location}
                            </span>
                          </>
                        )}
                      </div>

                      {condList.length > 0 && (
                        <div className="rounded-xl bg-[#f5ecdc] border border-[#e3cfa8] p-2.5 text-xs text-[#4c2e16]">
                          <div className="font-bold text-[11px] text-[#765638] mb-1">
                            เงื่อนไขปลดล็อก:
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {condList.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: HEART POINTS 0-255 SIMULATOR */}
      {activeTab === 'HEARTS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 almanac-card-deep p-5 space-y-4">
            <div className="flex items-center gap-2 font-bold text-base text-[#3b2614]">
              <Heart className="w-5 h-5 text-[#d86488]" />
              <span>ตัวจำลองค่าความรัก (Affection 0 – 255 แต้ม)</span>
            </div>
            <p className="text-xs text-[#5c3d22] leading-relaxed">
              ในเบื้องหลังเกม Harvest Moon 64 ระบบจะเก็บค่าความรักของสาวๆ และชาวเมืองเป็นตัวเลข{' '}
              <strong>0 ถึง 255 แต้ม</strong> (สีหัวใจเปลี่ยนทุกๆ ~51 แต้ม) ลองเลื่อนแถบดูเงื่อนไขแต่ละช่วงได้ทันที:
            </p>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-bold text-[#3b2614]">
                <span>คะแนนความรักปัจจุบัน: {simPoints} / 255</span>
                <span className={`px-3 py-0.5 rounded-full border text-xs ${simTier.bg} ${simTier.border} ${simTier.text}`}>
                  {simTier.labelTh} ({simTier.range})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                value={simPoints}
                onChange={(e) => setSimPoints(Number(e.target.value))}
                className="w-full accent-[#d86488]"
              />
            </div>

            <div className={`rounded-2xl border-2 p-4 space-y-1.5 ${simTier.bg} ${simTier.border}`}>
              <div className={`font-bold text-sm ${simTier.text}`}>
                {simTier.labelTh} ({simTier.labelEn}) — {simTier.range} แต้ม
              </div>
              <p className="text-xs text-[#4c2e16] leading-relaxed">{simTier.unlockNote}</p>
            </div>

            <div className="rounded-xl bg-[#f5ecdc] border border-[#d7be98] p-3.5 text-xs text-[#4c2e16] space-y-1">
              <div className="font-bold text-[#3b2614]">ทริคแต้มความรักที่คนเล่นจริงควรรู้:</div>
              <ul className="list-disc pl-4 space-y-1">
                <li>คุยครั้งแรกของวัน: <strong>+1 แต้ม</strong></li>
                <li>ให้ของโปรด (Love): <strong>+3 ถึง +5 แต้ม</strong> / กล่องดนตรีซ่อมแล้ว: เพิ่มสูงมากทุกวัน!</li>
                <li>เต้นรำในงานเทศกาลดอกไม้ (23 ผลิ) & ชมพลุ (1 ร้อน) & Starry Night (24 หนาว): โบนัสก้อนใหญ่</li>
                <li>ห้ามทิ้งขยะลงพื้น (เช่น รองเท้า/กระป๋องจากตกปลา) เพราะจะ <strong>ลดค่ามิตรภาพทั้งหมู่บ้าน!</strong></li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6 almanac-card p-5 space-y-3">
            <div className="font-bold text-base text-[#3b2614]">
              ตารางเทียบสีหัวใจทั้ง 5 ระดับใน Harvest Moon 64
            </div>
            <div className="space-y-2.5">
              {HEART_TIERS.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-xl border-2 p-3 flex items-start gap-3 ${t.bg} ${t.border}`}
                >
                  <span className={`w-4 h-4 rounded-full border-2 shrink-0 mt-0.5 ${t.dot}`} />
                  <div className="text-xs space-y-0.5">
                    <div className={`font-bold ${t.text}`}>
                      {t.labelTh} ({t.labelEn}) — {t.range} แต้ม
                    </div>
                    <p className="text-[#4c2e16] leading-relaxed">{t.unlockNote}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
