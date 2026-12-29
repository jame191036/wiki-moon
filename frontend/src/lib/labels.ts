import type {
  ItemCategory,
  LocationCategory,
  NpcRole,
  PreferenceLevel,
  QuestType,
  Season,
} from '@/types/wiki';

export const SEASON_LABELS: Record<
  Season,
  { th: string; en: string; badge: string }
> = {
  SPRING: {
    th: 'ใบไม้ผลิ',
    en: 'Spring',
    badge: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]',
  },
  SUMMER: {
    th: 'ฤดูร้อน',
    en: 'Summer',
    badge: 'bg-[#fef2cf] text-[#8f4f05] border-[#e7be63]',
  },
  FALL: {
    th: 'ใบไม้ร่วง',
    en: 'Fall',
    badge: 'bg-[#fde8d7] text-[#943d11] border-[#e3a87b]',
  },
  WINTER: {
    th: 'ฤดูหนาว',
    en: 'Winter',
    badge: 'bg-[#e3f1fa] text-[#1d5478] border-[#9ec5df]',
  },
  ALL: {
    th: 'ทุกฤดู',
    en: 'All Seasons',
    badge: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
  },
};

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  CROP: 'พืชผัก & ดอกไม้',
  SEED: 'เมล็ดพันธุ์',
  ANIMAL_PRODUCT: 'ผลผลิตจากสัตว์',
  TOOL: 'อุปกรณ์ทำฟาร์ม',
  UPGRADE: 'อัปเกรด',
  FORAGE: 'ของป่า',
  FISH: 'ปลา',
  DISH: 'อาหาร & เครื่องดื่ม',
  GIFT: 'ของขวัญ',
  SPECIAL: 'ไอเทมพิเศษ',
};

export const NPC_ROLE_LABELS: Record<
  NpcRole,
  { label: string; badge: string }
> = {
  BACHELORETTE: {
    label: 'สาวๆ ที่จีบได้',
    badge: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]',
  },
  BACHELOR: {
    label: 'หนุ่มๆ ที่จีบได้',
    badge: 'bg-[#e3f1fa] text-[#1d5478] border-[#9ec5df]',
  },
  VILLAGER: {
    label: 'ชาวเมือง',
    badge: 'bg-[#f3e6d0] text-[#5c3d22] border-[#cfb289]',
  },
  RIVAL: {
    label: 'คู่แข่งความรัก',
    badge: 'bg-[#efe6fa] text-[#5c2c8a] border-[#c8a9e8]',
  },
  MERCHANT: {
    label: 'พ่อค้า / เจ้าของร้าน',
    badge: 'bg-[#fef2cf] text-[#854d0e] border-[#e5be63]',
  },
  SPECIAL: {
    label: 'ตัวละครพิเศษ',
    badge: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
  },
};

export const PREFERENCE_LABELS: Record<
  PreferenceLevel,
  { label: string; badge: string }
> = {
  LOVE: {
    label: 'ชอบมากที่สุด',
    badge: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e39ab2]',
  },
  LIKE: {
    label: 'ชอบ',
    badge: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
  },
  NEUTRAL: {
    label: 'เฉยๆ',
    badge: 'bg-[#f3e6d0] text-[#5c3d22] border-[#cfb289]',
  },
  DISLIKE: {
    label: 'ไม่ชอบ',
    badge: 'bg-[#fde8d7] text-[#943d11] border-[#e3a87b]',
  },
  HATE: {
    label: 'เกลียดมาก',
    badge: 'bg-[#fbe1e1] text-[#8e1b1b] border-[#e09393]',
  },
};

export const QUEST_TYPE_LABELS: Record<
  QuestType,
  { label: string; badge: string }
> = {
  QUEST: {
    label: 'เควสต์หลัก/รอง',
    badge: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
  },
  FESTIVAL: {
    label: 'เทศกาลประจำปี',
    badge: 'bg-[#fef2cf] text-[#854d0e] border-[#e5be63]',
  },
  HEART_EVENT: {
    label: 'อีเวนต์หัวใจ',
    badge: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]',
  },
  PHOTO_EVENT: {
    label: 'อัลบั้มรูป (16 รูป)',
    badge: 'bg-[#e3effa] text-[#214b7a] border-[#9dbfe3]',
  },
  POWER_BERRY: {
    label: 'Power Berry',
    badge: 'bg-[#fbe1e1] text-[#8e1b1b] border-[#e09393]',
  },
  RANDOM_EVENT: {
    label: 'เหตุการณ์สุ่ม',
    badge: 'bg-[#f3e6d0] text-[#5c3d22] border-[#cfb289]',
  },
  SECRET: {
    label: 'ความลับ / ทริค',
    badge: 'bg-[#efe6fa] text-[#5c2c8a] border-[#c8a9e8]',
  },
};

export const LOCATION_CATEGORY_LABELS: Record<LocationCategory, string> = {
  SHOP: 'ร้านค้า',
  FARM: 'ฟาร์ม / ไร่',
  TOWN: 'สถานที่ในหมู่บ้าน',
  NATURE: 'ธรรมชาติ / ภูเขา',
  HOUSE: 'บ้านพัก / ช่างไม้',
  SPECIAL: 'สถานที่ลับ',
};

export function formatThaiSeason(season: Season): string {
  switch (season) {
    case 'SPRING':
      return 'ฤดูใบไม้ผลิ';
    case 'SUMMER':
      return 'ฤดูร้อน';
    case 'FALL':
      return 'ฤดูใบไม้ร่วง';
    case 'WINTER':
      return 'ฤดูหนาว';
    default:
      return 'ทุกฤดู';
  }
}

export function splitConditionItems(conditions: string): string[] {
  return conditions
    .split(/\s+\+\s+|\r?\n/)
    .map((part) => part.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}
