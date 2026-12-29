import {
  NpcRole,
  PreferenceLevel,
  Season,
} from '../../../common/enums/wiki.enums';
import { NpcScheduleSlot } from '../../../modules/npcs/entities/npc.entity';

export interface NpcPreferenceSeed {
  itemSlug: string;
  level: PreferenceLevel;
  note?: string;
}

export interface NpcSeed {
  slug: string;
  nameTh: string;
  nameEn: string;
  role: NpcRole;
  birthdaySeason: Season | null;
  birthdayDay: number | null;
  location: string;
  family: string | null;
  rivalName: string | null;
  description: string;
  heartEventsSummary: string | null;
  schedule: NpcScheduleSlot[];
  preferences: NpcPreferenceSeed[];
}

export const HM64_NPCS: NpcSeed[] = [
  {
    slug: 'maria',
    nameTh: 'มาเรีย',
    nameEn: 'Maria',
    role: NpcRole.BACHELORETTE,
    birthdaySeason: Season.WINTER,
    birthdayDay: 11,
    location: 'ห้องสมุด (Library) / บ้านนายกเทศมนตรี',
    family: 'พ่อ: นายกเทศมนตรีโธมัส (Mayor), แม่: แอนนา (Anna)',
    rivalName: 'แฮร์ริส (Harris)',
    description:
      'ลูกสาวนายกเทศมนตรีผู้เรียบร้อย ขี้อาย และรักการอ่านหนังสือ ดูแลห้องสมุดประจำหมู่บ้านทุกวันยกเว้นวันจันทร์และฤดูร้อน',
    heartEventsSummary:
      '• หัวใจฟ้า: อีเวนต์ความฝัน / นกสีน้ำเงิน\n• หัวใจเหลือง: อีเวนต์เยี่ยมไข้ตอนมาเรียป่วย\n• หัวใจชมพู (ฤดูร้อน): อีเวนต์ชวนไปดูหิ่งห้อยบนภูเขาและถ่ายรูปคู่ลงอัลบั้ม!',
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'อังคาร - อาทิตย์ (ใบไม้ผลิ / ใบไม้ร่วง / หนาว)',
        weather: 'ทุกสภาพอากาศ',
        location: 'ห้องสมุด (Library)',
      },
      {
        time: '09:00 - 17:00',
        days: 'วันจันทร์ / ตลอดฤดูร้อน',
        weather: 'แดดออก',
        location: 'โบสถ์ (Church) หรือภูเขา',
      },
      {
        time: '18:00 เป็นต้นไป',
        days: 'ทุกวัน',
        location: 'บ้านนายกเทศมนตรี',
      },
    ],
    preferences: [
      { itemSlug: 'cabbage', level: PreferenceLevel.LOVE, note: 'ผักโปรดที่สุดของมาเรีย!' },
      { itemSlug: 'eggplant', level: PreferenceLevel.LOVE, note: 'ของโปรดฤดูใบไม้ร่วง' },
      { itemSlug: 'music-box', level: PreferenceLevel.LOVE, note: 'บวกหัวใจเยอะมาก' },
      { itemSlug: 'milk-s', level: PreferenceLevel.LIKE },
      { itemSlug: 'milk-l', level: PreferenceLevel.LIKE },
      { itemSlug: 'cake', level: PreferenceLevel.LIKE },
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.HATE, note: 'เกลียดของมีพิษและขยะ' },
    ],
  },
  {
    slug: 'popuri',
    nameTh: 'โปปุริ',
    nameEn: 'Popuri',
    role: NpcRole.BACHELORETTE,
    birthdaySeason: Season.SPRING,
    birthdayDay: 22,
    location: 'ร้านดอกไม้ (Flower Shop)',
    family: 'พ่อ: บาซิล (Basil), แม่: ลิลเลีย (Lillia)',
    rivalName: 'เกรย์ (Gray)',
    description:
      'สาวผมชมพูร่าเริงสดใสประจำร้านดอกไม้ รักดอกไม้และธรรมชาติมาก จีบง่ายที่สุดคนหนึ่งในเกมเพราะชอบดอกไม้ฟรีที่เก็บได้บนภูเขา',
    heartEventsSummary:
      '• หัวใจฟ้า: อีเวนต์ความฝันในสวนดอกไม้\n• หัวใจเหลือง: อีเวนต์ช่วยโปปุริจากอาการป่วย\n• หัวใจชมพู (ฤดูใบไม้ผลิ): อีเวนต์ผีเสื้อสีน้ำเงินบนภูเขาและถ่ายรูปลงอัลบั้ม!',
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'จันทร์ - ศุกร์',
        weather: 'แดดออก',
        location: 'ร้านดอกไม้ (Flower Shop)',
      },
      {
        time: '09:00 - 17:00',
        days: 'เสาร์ - อาทิตย์',
        weather: 'แดดออก',
        location: 'หน้าเบเกอรี่ หรือบนภูเขา',
      },
      {
        time: 'ทั้งวัน',
        days: 'วันฝนตก',
        weather: 'ฝนตก',
        location: 'ในร้านดอกไม้',
      },
    ],
    preferences: [
      { itemSlug: 'strawberry', level: PreferenceLevel.LOVE, note: 'ของโปรดอันดับ 1!' },
      { itemSlug: 'moondrop-flower', level: PreferenceLevel.LOVE, note: 'ดอกไม้ฟรีที่หาง่ายมาก' },
      { itemSlug: 'pink-cat-mint', level: PreferenceLevel.LOVE },
      { itemSlug: 'cake', level: PreferenceLevel.LOVE },
      { itemSlug: 'music-box', level: PreferenceLevel.LOVE },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
      { itemSlug: 'tomato', level: PreferenceLevel.LIKE },
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.HATE },
    ],
  },
  {
    slug: 'elli',
    nameTh: 'เอลลี่',
    nameEn: 'Elli',
    role: NpcRole.BACHELORETTE,
    birthdaySeason: Season.FALL,
    birthdayDay: 1,
    location: 'ร้านเบเกอรี่ (Bakery)',
    family: 'คุณยายเอลเลน (Ellen)',
    rivalName: 'เจฟฟ์ (Jeff)',
    description:
      'สาวอ่อนโยนขยันทำงานที่ร้านเบเกอรี่ ชอบทำขนมและดูแลคุณยายเอลเลนเป็นอย่างดี รักไข่ นม และปลาสดมาก',
    heartEventsSummary:
      '• หัวใจฟ้า: อีเวนต์ทำขนมเค้ก / ความฝัน\n• หัวใจเหลือง: อีเวนต์ชิมขนมในร้านเบเกอรี่\n• หัวใจชมพู (ฤดูใบไม้ร่วง): อีเวนต์ปิกนิกและถ่ายรูปคู่ที่ภูเขา!',
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'อังคาร - อาทิตย์',
        weather: 'ทุกสภาพอากาศ',
        location: 'ร้านเบเกอรี่ (Bakery)',
      },
      {
        time: '09:00 - 17:00',
        days: 'วันจันทร์ (วันหยุดร้าน)',
        weather: 'แดดออก',
        location: 'ริมบึงบนภูเขา (Fisherman Pond) หรือบ้านคุณยายเอลเลน',
      },
    ],
    preferences: [
      { itemSlug: 'egg', level: PreferenceLevel.LOVE, note: 'หาได้ทุกวันจากเล้าไก่' },
      { itemSlug: 'milk-l', level: PreferenceLevel.LOVE },
      { itemSlug: 'large-fish', level: PreferenceLevel.LOVE, note: 'เอลลี่ชอบปลามาก!' },
      { itemSlug: 'cake', level: PreferenceLevel.LOVE },
      { itemSlug: 'music-box', level: PreferenceLevel.LOVE },
      { itemSlug: 'milk-s', level: PreferenceLevel.LIKE },
      { itemSlug: 'moondrop-flower', level: PreferenceLevel.LIKE },
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.HATE },
    ],
  },
  {
    slug: 'ann',
    nameTh: 'แอน',
    nameEn: 'Ann',
    role: NpcRole.BACHELORETTE,
    birthdaySeason: Season.SUMMER,
    birthdayDay: 14,
    location: 'ฟาร์มสัตว์ Green Ranch',
    family: 'พ่อ: ดั๊ก (Doug), พี่ชาย: เกรย์ (Gray)',
    rivalName: 'คลิฟฟ์ (Cliff)',
    description:
      'สาวห้าวใจดีรักสัตว์แห่งฟาร์ม Green Ranch ชื่นชอบงานประดิษฐ์ การเลี้ยงสัตว์ และอาหารอร่อยจากผลผลิตฟาร์ม',
    heartEventsSummary:
      '• หัวใจฟ้า: อีเวนต์ความฝันที่ฟาร์ม\n• หัวใจเหลือง: อีเวนต์แอนข้อเท้าแพลงตอนฝนตก\n• หัวใจชมพู (ฤดูหนาว): อีเวนต์พบนกกระเรียน / ถ่ายรูปคู่ลงอัลบั้ม!',
    schedule: [
      {
        time: '08:00 - 17:00',
        days: 'ทุกวัน (ยกเว้นวันพฤหัสบดี)',
        weather: 'แดดออก',
        location: 'ลานฟาร์มสัตว์ Green Ranch',
      },
      {
        time: '09:00 - 17:00',
        days: 'วันพฤหัสบดี',
        weather: 'แดดออก',
        location: 'ไร่องุ่น (Vineyard) หรือจัตุรัสหมู่บ้าน',
      },
    ],
    preferences: [
      { itemSlug: 'corn', level: PreferenceLevel.LOVE, note: 'ของโปรดอันดับ 1 ของแอน' },
      { itemSlug: 'wool', level: PreferenceLevel.LOVE, note: 'ชอบขนแกะมาก' },
      { itemSlug: 'potato', level: PreferenceLevel.LOVE },
      { itemSlug: 'mushroom', level: PreferenceLevel.LOVE },
      { itemSlug: 'music-box', level: PreferenceLevel.LOVE },
      { itemSlug: 'cake', level: PreferenceLevel.LIKE },
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.HATE },
    ],
  },
  {
    slug: 'karen',
    nameTh: 'คาเรน',
    nameEn: 'Karen',
    role: NpcRole.BACHELORETTE,
    birthdaySeason: Season.WINTER,
    birthdayDay: 29,
    location: 'ไร่องุ่น (Vineyard) / บาร์ / ชายหาด',
    family: 'พ่อ: กอตซ์ (Gotz), แม่: ซาช่า (Sasha)',
    rivalName: 'ไค (Kai)',
    description:
      'สาวสวยมาดเท่แห่งไร่องุ่น แม้ภายนอกจะดูแข็งกระด้างและอยากหนีไปเมืองใหญ่ แต่จริงๆ เป็นคนอ่อนโยนและรักสุนัขมาก',
    heartEventsSummary:
      '• สำคัญ: ต้องช่วยกอบกู้ไร่องุ่น (Door to Heaven) ไม่เช่นนั้นเธออาจย้ายออกจากเมือง!\n• ทริคลับ: อุ้มสุนัขโชว์ให้คาเรนดูซ้ำได้เรื่อยๆ\n• หัวใจชมพู (ฤดูใบไม้ร่วง): อีเวนต์ถ่ายรูปคู่ที่ไร่องุ่น!',
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'จันทร์ - ศุกร์',
        weather: 'แดดออก',
        location: 'ไร่องุ่น (Vineyard) หรือชายหาด',
      },
      {
        time: '18:00 - 23:00',
        days: 'จันทร์ - เสาร์',
        weather: 'ทุกสภาพอากาศ',
        location: 'บาร์ (Bar) ในหมู่บ้าน',
      },
    ],
    preferences: [
      { itemSlug: 'wine', level: PreferenceLevel.LOVE, note: 'ของโปรดอันดับ 1 ของคาเรน!' },
      { itemSlug: 'veryberry', level: PreferenceLevel.LOVE, note: 'เก็บฟรีบนภูเขาในฤดูใบไม้ผลิ' },
      { itemSlug: 'wild-grapes', level: PreferenceLevel.LOVE },
      { itemSlug: 'music-box', level: PreferenceLevel.LOVE },
      { itemSlug: 'pizza' as never, level: PreferenceLevel.LIKE },
      { itemSlug: 'cake', level: PreferenceLevel.DISLIKE, note: 'คาเรนไม่ค่อยชอบของหวาน' },
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.HATE },
    ].filter((p) => p.itemSlug !== ('pizza' as never)),
  },
  {
    slug: 'rick',
    nameTh: 'ริค',
    nameEn: 'Rick',
    role: NpcRole.MERCHANT,
    birthdaySeason: Season.SUMMER,
    birthdayDay: 11,
    location: 'ร้านอุปกรณ์ของริค (Rick\'s Tool Shop)',
    family: 'ลูกพี่ลูกน้องของแอนและเกรย์',
    rivalName: null,
    description:
      'นักประดิษฐ์และเจ้าของร้านขายอุปกรณ์ฟาร์ม เป็นคนเดียวในหมู่บ้านที่สามารถซ่อม "กล่องดนตรีพัง (Broken Music Box)" ให้ฟรี!',
    heartEventsSummary: null,
    schedule: [
      {
        time: '10:00 - 18:00',
        days: 'จันทร์ - ศุกร์',
        location: 'ร้านอุปกรณ์ของริค (Rick\'s Tool Shop)',
      },
      {
        time: '10:00 - 17:00',
        days: 'เสาร์ - อาทิตย์',
        location: 'หน้าจัตุรัสหมู่บ้าน',
      },
    ],
    preferences: [
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
      { itemSlug: 'corn', level: PreferenceLevel.LIKE },
      { itemSlug: 'wine', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'doug',
    nameTh: 'ดั๊ก',
    nameEn: 'Doug',
    role: NpcRole.MERCHANT,
    birthdaySeason: Season.FALL,
    birthdayDay: 11,
    location: 'ฟาร์มสัตว์ Green Ranch',
    family: 'ลูกสาว: แอน (Ann), ลูกชาย: เกรย์ (Gray)',
    rivalName: null,
    description:
      'เจ้าของฟาร์มสัตว์ Green Ranch อารมณ์ดี ผู้มอบลูกม้าฟรีให้คุณในฤดูใบไม้ผลิปีแรก และเป็นผู้ขายวัว แกะ ไก่ และอาหารสัตว์',
    heartEventsSummary: null,
    schedule: [
      {
        time: '08:00 - 17:00',
        days: 'ทุกวันยกเว้นวันพฤหัสบดี',
        location: 'ร้านฟาร์มสัตว์ Green Ranch',
      },
      {
        time: '18:00 - 22:00',
        days: 'ตอนเย็น',
        location: 'บาร์ (Bar)',
      },
    ],
    preferences: [
      { itemSlug: 'wine', level: PreferenceLevel.LOVE },
      { itemSlug: 'milk-l', level: PreferenceLevel.LIKE },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'mayor-thomas',
    nameTh: 'นายกเทศมนตรีโธมัส',
    nameEn: 'Mayor Thomas',
    role: NpcRole.VILLAGER,
    birthdaySeason: Season.SUMMER,
    birthdayDay: 25,
    location: 'บ้านนายกเทศมนตรี / จัตุรัสหมู่บ้าน',
    family: 'ภรรยา: แอนนา, ลูกสาว: มาเรีย',
    rivalName: null,
    description:
      'นายกเทศมนตรีผู้ดูแลเทศกาลทั้งหมดในหมู่บ้านฟลาวเวอร์บัด และคอยแวะมาแจ้งข่าวสำคัญที่หน้าบ้านคุณเป็นประจำ',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'จันทร์ - อาทิตย์',
        location: 'เดินตรวจตราในจัตุรัสหมู่บ้านและร้านค้าต่างๆ',
      },
    ],
    preferences: [
      { itemSlug: 'potato', level: PreferenceLevel.LOVE },
      { itemSlug: 'turnip', level: PreferenceLevel.LIKE },
      { itemSlug: 'wine', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'harvest-sprites',
    nameTh: 'ภูติเก็บเกี่ยว',
    nameEn: 'Harvest Sprites',
    role: NpcRole.SPECIAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ถ้ำใต้ดินบนภูเขา (เข้าทางซ้ายของสะพาน)',
    family: null,
    rivalName: null,
    description:
      'เหล่าภูติจิ๋วใจดีที่อาศัยอยู่ในถ้ำบนภูเขา หากสนิทด้วยจะช่วยมอบสูตรอาหารและเป็นกุญแจสำคัญในการฟื้นฟูต้นองุ่นในไร่คาเรน!',
    heartEventsSummary: null,
    schedule: [
      {
        time: 'ตลอดทั้งวัน',
        days: 'ทุกวัน',
        location: 'ถ้ำภูติเก็บเกี่ยว (Harvest Sprite Cave)',
      },
    ],
    preferences: [
      { itemSlug: 'mushroom', level: PreferenceLevel.LOVE, note: 'ภูติชอบเห็ดและของป่ามาก' },
      { itemSlug: 'veryberry', level: PreferenceLevel.LOVE },
      { itemSlug: 'cake', level: PreferenceLevel.LOVE },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'potion-shop-dealer',
    nameTh: 'เจ้าของร้านยา',
    nameEn: 'Potion Shop Dealer',
    role: NpcRole.MERCHANT,
    birthdaySeason: Season.WINTER,
    birthdayDay: 19,
    location: 'ร้านยา (Potion Shop)',
    family: 'หลานชาย: เคนท์ (Kent) และสตู (Stu)',
    rivalName: null,
    description:
      'คุณตาร้านยาผู้รอบรู้สมุนไพร ขายยาฟื้นพลัง (Bodigizer / Turbojolt) และยารักษาสัตว์ เป็นไม่กี่คนที่ชอบเห็ดพิษ!',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'จันทร์ - ศุกร์',
        location: 'ร้านยา (Potion Shop)',
      },
      {
        time: '10:00 - 16:00',
        days: 'เสาร์ - อาทิตย์',
        location: 'บนภูเขา (เก็บสมุนไพร)',
      },
    ],
    preferences: [
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.LOVE, note: 'ชอบเห็ดพิษเอาไปทำยา!' },
      { itemSlug: 'veryberry', level: PreferenceLevel.LIKE },
      { itemSlug: 'walnut', level: PreferenceLevel.LIKE },
    ],
  },
];
