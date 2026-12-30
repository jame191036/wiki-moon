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
  imageUrl?: string;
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
  // =========================================================================
  // 1. สาวๆ ที่จีบได้ทั้ง 5 คน (5 Bachelorettes)
  // =========================================================================
  {
    slug: 'maria',
    nameTh: 'มาเรีย',
    nameEn: 'Maria',
    role: NpcRole.BACHELORETTE,
    imageUrl: '/images/wiki/npc-maria.jpg',
    birthdaySeason: Season.WINTER,
    birthdayDay: 11,
    location: 'ห้องสมุด (Library) / บ้านนายกเทศมนตรี',
    family: 'พ่อ: นายกเทศมนตรีโธมัส (Mayor), แม่: แอนนา (Anna)',
    rivalName: 'แฮร์ริส (Harris)',
    description:
      'ลูกสาวนายกเทศมนตรีผู้เรียบร้อย ขี้อาย และรักการอ่านหนังสือ ดูแลห้องสมุดประจำหมู่บ้านทุกวันยกเว้นวันจันทร์และฤดูร้อน (ข้อควรระวัง: เธอกลัวสุนัข! และมอบกะหล่ำปลีให้เธอเพื่อรับสูตร Rolled Cabbage)',
    heartEventsSummary:
      '• หัวใจฟ้า: อีเวนต์ความฝัน / นกสีน้ำเงิน\n• หัวใจเหลือง: อีเวนต์เยี่ยมไข้ตอนมาเรียป่วย\n• หัวใจชมพู (ฤดูร้อน — ทุกวันที่แดดออกไม่ติดเทศกาล หลัง 18:00 น.): มาเรียจะมาชวนไปดูหิ่งห้อยและรับรูปถ่าย #11/16!',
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
      { itemSlug: 'cabbage', level: PreferenceLevel.LOVE, note: 'ผักโปรดที่สุด + ปลดล็อกสูตร Rolled Cabbage!' },
      { itemSlug: 'music-box', level: PreferenceLevel.LOVE, note: 'บวกหัวใจเยอะมาก' },
      { itemSlug: 'eggplant', level: PreferenceLevel.LIKE },
      { itemSlug: 'turnip', level: PreferenceLevel.LIKE },
      { itemSlug: 'milk-s', level: PreferenceLevel.LIKE },
      { itemSlug: 'milk-l', level: PreferenceLevel.LIKE },
      { itemSlug: 'cake', level: PreferenceLevel.LIKE },
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.HATE, note: 'เกลียดของมีพิษและกลัวสุนัข' },
    ],
  },
  {
    slug: 'popuri',
    nameTh: 'โปปุริ',
    nameEn: 'Popuri',
    role: NpcRole.BACHELORETTE,
    imageUrl: '/images/wiki/npc-popuri.jpg',
    birthdaySeason: Season.SPRING,
    birthdayDay: 22,
    location: 'ร้านดอกไม้ (Flower Shop)',
    family: 'พ่อ: บาซิล (Basil), แม่: ลิลเลีย (Lillia)',
    rivalName: 'เกรย์ (Gray)',
    description:
      'สาวผมชมพูร่าเริงสดใสประจำร้านดอกไม้ รักดอกไม้และธรรมชาติมาก จีบง่ายที่สุดคนหนึ่งในเกมเพราะชอบดอกไม้ฟรีที่เก็บได้บนภูเขา (มอบสตรอว์เบอร์รีเพื่อรับสูตร Strawberry Jam)',
    heartEventsSummary:
      '• หัวใจฟ้า: อีเวนต์ความฝันในสวนดอกไม้\n• หัวใจเหลือง: อีเวนต์ช่วยโปปุริ\n• หัวใจชมพู (ปีที่ 2+): ซื้อเมล็ด Blue Mist Flower วันที่ 25 ฤดูใบไม้ผลิ ปลูกรดน้ำทุกวันข้างบ่อเทพธิดาจนบานในฤดูร้อนเพื่อรับรูปถ่าย #15/16!',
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
      { itemSlug: 'strawberry', level: PreferenceLevel.LOVE, note: 'ของโปรดอันดับ 1 + ปลดล็อกสูตร Strawberry Jam!' },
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
    imageUrl: '/images/wiki/npc-elli.jpg',
    birthdaySeason: Season.FALL,
    birthdayDay: 1,
    location: 'ร้านเบเกอรี่ (Bakery)',
    family: 'คุณยาย: เอลเลน (Ellen)',
    rivalName: 'เจฟฟ์ (Jeff)',
    description:
      'สาวอ่อนโยนขยันทำงานที่ร้านเบเกอรี่ ชอบทำขนมและดูแลคุณยายเอลเลนเป็นอย่างดี รักไข่ นม และปลาสดมาก (มอบไข่หรือนมเพื่อรับสูตร Bread Pudding)',
    heartEventsSummary:
      '• หัวใจฟ้า: อีเวนต์ทำขนมเค้ก / ความฝัน\n• หัวใจเหลือง: อีเวนต์ชิมขนมในร้านเบเกอรี่\n• หัวใจชมพู (ฟิกซ์วันที่ 9 ฤดูใบไม้ร่วง แดดออก): กลับฟาร์มก่อนเที่ยงคืน เอลลี่จะชวนไปบ่อเทพธิดาและรับรูปถ่าย #12/16!',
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
      { itemSlug: 'egg', level: PreferenceLevel.LOVE, note: 'หาได้ทุกวันจากเล้าไก่ + ปลดล็อกสูตร Bread Pudding' },
      { itemSlug: 'milk-g', level: PreferenceLevel.LOVE },
      { itemSlug: 'milk-l', level: PreferenceLevel.LOVE },
      { itemSlug: 'large-fish', level: PreferenceLevel.LOVE, note: 'เอลลี่ชอบปลาตัวกลางและใหญ่มาก!' },
      { itemSlug: 'medium-fish', level: PreferenceLevel.LOVE },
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
    imageUrl: '/images/wiki/npc-ann.jpg',
    birthdaySeason: Season.SUMMER,
    birthdayDay: 14,
    location: 'ฟาร์มสัตว์ Green Ranch',
    family: 'พ่อ: ดั๊ก (Doug), พี่ชาย: เกรย์ (Gray), ลูกพี่ลูกน้อง: ริค (Rick)',
    rivalName: 'คลิฟฟ์ (Cliff)',
    description:
      'สาวห้าวใจดีรักสัตว์แห่งฟาร์ม Green Ranch ชื่นชอบงานประดิษฐ์ การเลี้ยงสัตว์ และอาหารจากฟาร์ม (มอบมันฝรั่งเพื่อรับสูตร Mashed Potatoes)',
    heartEventsSummary:
      '• หัวใจฟ้า: อีเวนต์ความฝันที่ฟาร์ม\n• หัวใจเหลือง: อีเวนต์แอนข้อเท้าแพลงตอนฝนตก\n• หัวใจชมพู (ทุกวันหิมะไม่ตกในฤดูหนาว): เข้าฟาร์มตอนกลางวัน แอนจะชวนไปดู Pika Bunny บนภูเขาและรับรูปถ่าย #13/16!',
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
      { itemSlug: 'potato', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Mashed Potatoes' },
      { itemSlug: 'wool', level: PreferenceLevel.LOVE },
      { itemSlug: 'good-wool', level: PreferenceLevel.LOVE },
      { itemSlug: 'music-box', level: PreferenceLevel.LOVE },
      { itemSlug: 'mushroom', level: PreferenceLevel.LIKE },
      { itemSlug: 'cake', level: PreferenceLevel.LIKE },
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.HATE },
    ],
  },
  {
    slug: 'karen',
    nameTh: 'คาเรน',
    nameEn: 'Karen',
    role: NpcRole.BACHELORETTE,
    imageUrl: '/images/wiki/npc-karen.jpg',
    birthdaySeason: Season.WINTER,
    birthdayDay: 29,
    location: 'ไร่องุ่น (Vineyard) / บาร์ / ชายหาด',
    family: 'พ่อ: กอตซ์ (Gotz), แม่: ซาช่า (Sasha)',
    rivalName: 'ไค (Kai)',
    description:
      'สาวสวยมาดเท่แห่งไร่องุ่น แม้ภายนอกจะดูแข็งกระด้างและอยากหนีไปเมืองใหญ่ แต่จริงๆ อ่อนโยนและรักสุนัขมาก (มอบสตรอว์เบอร์รีเพื่อรับสูตร Strawberry Champagne)',
    heartEventsSummary:
      '• สำคัญ: ต้องช่วยกอบกู้ไร่องุ่น (Door to Heaven) มิฉะนั้นเธออาจย้ายออกจากเมือง!\n• ทริคลับ: อุ้มสุนัขโชว์ให้คาเรนดูซ้ำได้ไม่จำกัดครั้งในวันเดียว\n• หัวใจชมพู (ฟิกซ์คืน 6 → 7 ฤดูใบไม้ร่วง 21:00 น.): รับรูปถ่าย #14/16 (Kiefu Fairies)!',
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
      { itemSlug: 'tomato', level: PreferenceLevel.LOVE },
      { itemSlug: 'strawberry', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Strawberry Champagne' },
      { itemSlug: 'music-box', level: PreferenceLevel.LOVE },
      { itemSlug: 'cake', level: PreferenceLevel.DISLIKE, note: 'คาเรนไม่ค่อยชอบของหวาน' },
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.HATE },
    ],
  },

  // =========================================================================
  // 2. คู่แข่งความรักทั้ง 5 คน (5 Rival Bachelors)
  // =========================================================================
  {
    slug: 'harris',
    nameTh: 'แฮร์ริส',
    nameEn: 'Harris',
    role: NpcRole.RIVAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'เดินส่งจดหมายทั่วหมู่บ้าน / หน้าห้องสมุด / บาร์',
    family: 'บุรุษไปรษณีย์ประจำหมู่บ้านฟลาวเวอร์บัด',
    rivalName: 'คู่ของ มาเรีย (Maria)',
    description:
      'บุรุษไปรษณีย์ผู้ขยันขันแข็งและแอบหลงรักมาเรีย หากคุณสนิทกับแฮร์ริส (และไม่ได้จีบมาเรีย) ทั้งคู่จะแต่งงานและมีลูกด้วยกัน! (มอบมันฝรั่งเพื่อรับสูตร Garlic Potato Beef)',
    heartEventsSummary:
      '• ระบบแต่งงานคู่แข่ง: ต้องเพิ่มค่าความสนิทกับแฮร์ริสให้สูง (200+) เพื่อปลดล็อกคัตซีนจีบมาเรียและงานแต่งของทั้งคู่',
    schedule: [
      {
        time: '08:00 - 15:00',
        days: 'ทุกวัน',
        location: 'เดินส่งจดหมายในหมู่บ้าน / หน้าฟาร์ม / จัตุรัส',
      },
      {
        time: '18:00 - 22:00',
        days: 'จันทร์ - เสาร์',
        location: 'บาร์ (Bar) หรือรอบจัตุรัส',
      },
    ],
    preferences: [
      { itemSlug: 'potato', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Garlic Potato Beef' },
      { itemSlug: 'edible-herb', level: PreferenceLevel.LIKE },
      { itemSlug: 'cake', level: PreferenceLevel.LIKE },
      { itemSlug: 'wine', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'gray',
    nameTh: 'เกรย์',
    nameEn: 'Gray',
    role: NpcRole.RIVAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ฟาร์มสัตว์ Green Ranch / บาร์ตอนค่ำ',
    family: 'พ่อ: ดั๊ก (Doug), น้องสาว: แอน (Ann), ลูกพี่ลูกน้อง: ริค (Rick)',
    rivalName: 'คู่ของ โปปุริ (Popuri)',
    description:
      'พี่ชายมาดขรึมของแอนที่ทำงานดูแลม้าและสัตว์ใน Green Ranch ดูเหมือนคนเข้าถึงยากแต่จริงๆ ใจดีและแอบชอบโปปุริ (มอบไข่ไก่เพื่อรับสูตร Stuffed Omelet)',
    heartEventsSummary:
      '• ระบบแต่งงานคู่แข่ง: สนิทกับเกรย์ (ให้ไข่หรือแร่จากเหมือง) เพื่อปลดล็อกอีเวนต์คู่แข่งระหว่างเกรย์กับโปปุริ',
    schedule: [
      {
        time: '08:00 - 17:00',
        days: 'ทุกวัน (ยกเว้นวันพฤหัสบดี)',
        location: 'ฟาร์มสัตว์ Green Ranch (ใกล้คอกม้า)',
      },
      {
        time: '18:00 - 23:00',
        days: 'จันทร์ - เสาร์',
        location: 'บาร์ (Bar)',
      },
    ],
    preferences: [
      { itemSlug: 'egg', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Stuffed Omelet' },
      { itemSlug: 'rare-metal', level: PreferenceLevel.LOVE },
      { itemSlug: 'iron-ore', level: PreferenceLevel.LIKE },
      { itemSlug: 'corn', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'jeff',
    nameTh: 'เจฟฟ์',
    nameEn: 'Jeff',
    role: NpcRole.RIVAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ร้านเบเกอรี่ (Bakery)',
    family: 'เจ้าของร้านเบเกอรี่ประจำหมู่บ้าน',
    rivalName: 'คู่ของ เอลลี่ (Elli)',
    description:
      'นักทำขนมปังใจดีขี้อายเจ้าของร้านเบเกอรี่ ทำงานเคียงข้างเอลลี่ทุกวัน รักนมวัวเป็นชีวิตจิตใจ (มอบนมวัวเพื่อรับสูตร Cinnamon Milk Tea)',
    heartEventsSummary:
      '• ระบบแต่งงานคู่แข่ง: มอบนมวัวให้เจฟฟ์บ่อยๆ เพื่อปลดล็อกเรื่องราวความรักระหว่างเจฟฟ์กับเอลลี่',
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'อังคาร - อาทิตย์',
        location: 'ในร้านเบเกอรี่ (Bakery)',
      },
      {
        time: '10:00 - 16:00',
        days: 'วันจันทร์',
        location: 'ภูเขา / รอบหมู่บ้าน',
      },
    ],
    preferences: [
      { itemSlug: 'milk-g', level: PreferenceLevel.LOVE, note: 'เจฟฟ์ชอบนมทองที่สุด!' },
      { itemSlug: 'milk-l', level: PreferenceLevel.LOVE },
      { itemSlug: 'milk-s', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Cinnamon Milk Tea' },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'cliff',
    nameTh: 'คลิฟฟ์',
    nameEn: 'Cliff',
    role: NpcRole.RIVAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'บนภูเขา / บ่อน้ำพุร้อน / ชายหาด / หน้าโบสถ์',
    family: 'นักเดินทางพเนจรคู่กับเหยี่ยวชื่อเคน (Cain)',
    rivalName: 'คู่ของ แอน (Ann)',
    description:
      'หนุ่มนักเดินทางพเนจรที่มาหิวเป็นลมหน้าบ้านคุณในเช้าวันที่ 18 ฤดูใบไม้ผลิ ปีที่ 1 เป็นคู่แข่งความรักของแอน (มอบไข่ไก่ใน "ฤดูหนาวเท่านั้น" เพื่อรับสูตร Spice Tea!)',
    heartEventsSummary:
      '• ข้อควรระวัง: หากคุณแต่งงานกับแอนและไม่ได้สนิทกับคลิฟฟ์ดีพอ คลิฟฟ์อาจออกเดินทางจากหมู่บ้านไปตลอดกาล!',
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน (หลังวันที่ 18 ฤดูใบไม้ผลิ ปี 1)',
        location: 'ภูเขา / ริมบึง / ชายหาด / ใกล้ Green Ranch',
      },
      {
        time: '18:00 - 22:00',
        days: 'ตอนเย็น',
        location: 'บาร์ (Bar) หรือชายหาด',
      },
    ],
    preferences: [
      { itemSlug: 'egg', level: PreferenceLevel.LOVE, note: 'ให้ในฤดูหนาวเพื่อปลดล็อกสูตร Spice Tea!' },
      { itemSlug: 'milk-l', level: PreferenceLevel.LIKE },
      { itemSlug: 'veryberry', level: PreferenceLevel.LIKE },
      { itemSlug: 'bread', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'kai',
    nameTh: 'ไค',
    nameEn: 'Kai',
    role: NpcRole.RIVAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ไร่องุ่น (Vineyard) / บาร์ตอนค่ำ',
    family: 'ผู้ดูแลไร่องุ่นให้ครอบครัวคาเรน',
    rivalName: 'คู่ของ คาเรน (Karen)',
    description:
      'หนุ่มอารมณ์ดีผิวเข้มผู้ช่วยดูแลไร่องุ่นของครอบครัวคาเรน เป็นกำลังสำคัญในเควสต์กอบกู้ต้นองุ่น (มอบเวรีเบอร์รีเพื่อรับสูตร Veryberry Wine)',
    heartEventsSummary:
      '• เงื่อนไขคู่แข่ง: ไคกับคาเรนจะแต่งงานกันได้ก็ต่อเมื่อคุณช่วยกอบกู้ไร่องุ่น (Door to Heaven) สำเร็จแล้วเท่านั้น!',
    schedule: [
      {
        time: '08:00 - 17:00',
        days: 'ทุกวัน',
        location: 'ไร่องุ่น (The Vineyard)',
      },
      {
        time: '18:00 - 23:00',
        days: 'จันทร์ - เสาร์',
        location: 'บาร์ (Bar)',
      },
    ],
    preferences: [
      { itemSlug: 'veryberry', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Veryberry Wine' },
      { itemSlug: 'wild-grapes', level: PreferenceLevel.LOVE },
      { itemSlug: 'wine', level: PreferenceLevel.LIKE },
      { itemSlug: 'tropical-fruit', level: PreferenceLevel.LIKE },
    ],
  },

  // =========================================================================
  // 3. พ่อค้า & เจ้าของร้านค้า (Merchants)
  // =========================================================================
  {
    slug: 'rick',
    nameTh: 'ริค',
    nameEn: 'Rick',
    role: NpcRole.MERCHANT,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ร้านอุปกรณ์ของริค (Rick\'s Tool Shop)',
    family: 'ลูกพี่ลูกน้องของแอนและเกรย์',
    rivalName: null,
    description:
      'นักประดิษฐ์และเจ้าของร้านขายอุปกรณ์ฟาร์ม เป็นคนเดียวที่ซ่อม "กล่องดนตรีพัง" ให้ฟรี และขายขนนกสีฟ้า (มอบนมวัวเพื่อรับสูตร Homemade Butter)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '10:00 - 18:00',
        days: 'จันทร์ - ศุกร์ (ปิดวันพุธ/เสาร์/อาทิตย์ และวันฝนตกบางวัน)',
        location: 'ร้านอุปกรณ์ของริค (Rick\'s Tool Shop)',
      },
      {
        time: '10:00 - 17:00',
        days: 'เสาร์ - อาทิตย์',
        location: 'หน้าจัตุรัสหมู่บ้าน',
      },
    ],
    preferences: [
      { itemSlug: 'milk-s', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Homemade Butter' },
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
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ฟาร์มสัตว์ Green Ranch',
    family: 'ลูกสาว: แอน (Ann), ลูกชาย: เกรย์ (Gray)',
    rivalName: null,
    description:
      'เจ้าของฟาร์มสัตว์ Green Ranch ผู้มอบลูกม้าฟรีในฤดูใบไม้ผลิปี 1 และเป็นคนมารับสมัครแข่งม้า/วัว/สุนัขล่วงหน้า 1 วัน (มอบข้าวโพดเพื่อรับสูตร Corn Fritter)',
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
      { itemSlug: 'corn', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Corn Fritter' },
      { itemSlug: 'wine', level: PreferenceLevel.LOVE },
      { itemSlug: 'milk-l', level: PreferenceLevel.LIKE },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'potion-shop-dealer',
    nameTh: 'เจ้าของร้านยา',
    nameEn: 'Potion Shop Dealer',
    role: NpcRole.MERCHANT,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ร้านยาสมุนไพร (Potion Shop)',
    family: 'หลานชาย: เคนท์ (Kent) และสตู (Stu)',
    rivalName: null,
    description:
      'คุณตาร้านยาผู้รอบรู้สมุนไพร ขายยาฟื้นพลังและยารักษาสัตว์ เป็นไม่กี่คนที่ชอบเห็ดพิษ! (มอบสมุนไพรกินได้ Edible Herb เพื่อรับสูตร Miso Soup with Sprouts)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'จันทร์ - ศุกร์',
        location: 'ร้านขายยาสมุนไพร (Potion Shop)',
      },
      {
        time: '10:00 - 16:00',
        days: 'เสาร์ - อาทิตย์',
        location: 'บนภูเขา (เก็บสมุนไพร)',
      },
    ],
    preferences: [
      { itemSlug: 'poisonous-mushroom', level: PreferenceLevel.LOVE, note: 'ชอบเห็ดพิษเอาไปทำยา!' },
      { itemSlug: 'edible-herb', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Miso Soup with Sprouts' },
      { itemSlug: 'medicinal-herb', level: PreferenceLevel.LOVE },
      { itemSlug: 'walnut', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'saibara',
    nameTh: 'ไซบาระ',
    nameEn: 'Saibara',
    role: NpcRole.MERCHANT,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ร้านงานฝีมือของไซบาระ (Craft Shop)',
    family: 'ช่างฝีมือและปั้นเครื่องดินเผาอาวุโสประจำหมู่บ้าน',
    rivalName: null,
    description:
      'คุณตาช่างฝีมือผู้เงียบขรึมเจ้าของร้านขายของแฮนด์เมด (ขายขลุ่ยโอคารินาและแจกัน) มอบสมุนไพรรักษาโรค (Medicinal Herb) เพื่อรับสูตร Sesame Dandelion Greens!',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'จันทร์ - ศุกร์ (ปิดเสาร์-อาทิตย์)',
        location: 'ร้านงานฝีมือของไซบาระ (Craft Shop)',
      },
    ],
    preferences: [
      { itemSlug: 'medicinal-herb', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Sesame Dandelion Greens' },
      { itemSlug: 'iron-ore', level: PreferenceLevel.LIKE },
      { itemSlug: 'turnip', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'duke',
    nameTh: 'ดยุค',
    nameEn: 'Duke',
    role: NpcRole.MERCHANT,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'บาร์ประจำหมู่บ้าน (Village Bar)',
    family: 'เจ้าของบาร์หมู่บ้านฟลาวเวอร์บัด',
    rivalName: null,
    description:
      'เจ้าของบาร์อารมณ์ดีที่เปิดร้านเฉพาะช่วงค่ำ 18:00–24:00 น. (ปิดวันอาทิตย์) มอบเวรีเบอร์รีเพื่อรับสูตร Hot Spicy Wine!',
    heartEventsSummary: null,
    schedule: [
      {
        time: '18:00 - 24:00',
        days: 'จันทร์ - เสาร์ (ปิดวันอาทิตย์)',
        location: 'บาร์ประจำหมู่บ้าน (Village Bar)',
      },
    ],
    preferences: [
      { itemSlug: 'veryberry', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Hot Spicy Wine' },
      { itemSlug: 'tropical-fruit', level: PreferenceLevel.LOVE },
      { itemSlug: 'wild-grapes', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'lillia',
    nameTh: 'ลิลเลีย',
    nameEn: 'Lillia',
    role: NpcRole.MERCHANT,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ร้านดอกไม้ (Flower Shop)',
    family: 'สามี: บาซิล (Basil), ลูกสาว: โปปุริ (Popuri)',
    rivalName: null,
    description:
      'คุณแม่ใจดีของโปปุริ ผู้ดูแลร้านขายเมล็ดพันธุ์ผักและดอกไม้ รวมถึงขายเมล็ด Blue Mist Flower ตั้งแต่วันที่ 25 ฤดูใบไม้ผลิ ปีที่ 2+ (มอบมะเขือเทศเมื่อสนิทแล้วเพื่อรับสูตร Twice-Cooked Tomatoes and Greens)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'จันทร์ - ศุกร์',
        location: 'ร้านดอกไม้ (Flower Shop)',
      },
    ],
    preferences: [
      { itemSlug: 'tomato', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Twice-Cooked Tomatoes and Greens (ต้องสนิทก่อน)' },
      { itemSlug: 'moondrop-flower', level: PreferenceLevel.LIKE },
      { itemSlug: 'strawberry', level: PreferenceLevel.LIKE },
    ],
  },

  // =========================================================================
  // 4. ชาวเมือง & ครอบครัวสำคัญ (Villagers)
  // =========================================================================
  {
    slug: 'mayor-thomas',
    nameTh: 'นายกเทศมนตรีโธมัส',
    nameEn: 'Mayor Thomas',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'บ้านนายกเทศมนตรี / จัตุรัสหมู่บ้าน',
    family: 'ภรรยา: แอนนา (Anna), ลูกสาว: มาเรีย (Maria)',
    rivalName: null,
    description:
      'นายกเทศมนตรีผู้จัดเทศกาลทั้งหมดในหมู่บ้านฟลาวเวอร์บัดและคอยแจ้งข่าวสารสำคัญ (มอบมันฝรั่งเพื่อรับสูตร Fried Potatoes & Bacon)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'จันทร์ - อาทิตย์',
        location: 'เดินตรวจตราในจัตุรัสหมู่บ้านและร้านค้าต่างๆ',
      },
    ],
    preferences: [
      { itemSlug: 'potato', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Fried Potatoes & Bacon' },
      { itemSlug: 'turnip', level: PreferenceLevel.LIKE },
      { itemSlug: 'wine', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'anna',
    nameTh: 'ป้าแอนนา',
    nameEn: 'Anna (Mayor\'s Wife)',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'บ้านนายกเทศมนตรี / จัตุรัสหมู่บ้าน',
    family: 'สามี: นายกเทศมนตรีโธมัส, ลูกสาว: มาเรีย (Maria)',
    rivalName: null,
    description:
      'ภรรยาของนายกเทศมนตรีและคุณแม่ของมาเรีย เชี่ยวชาญการทำอาหารประจำบ้าน (มอบหัวไชเท้าเพื่อรับสูตร Cream of Turnip Stew!)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน',
        location: 'หน้าบ้านนายกเทศมนตรี หรือจัตุรัสหมู่บ้าน',
      },
    ],
    preferences: [
      { itemSlug: 'turnip', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Cream of Turnip Stew' },
      { itemSlug: 'cabbage', level: PreferenceLevel.LIKE },
      { itemSlug: 'cake', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'basil',
    nameTh: 'บาซิล',
    nameEn: 'Basil',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ร้านดอกไม้ / ภูเขา (อยู่เฉพาะใบไม้ผลิ–ฤดูร้อน)',
    family: 'ภรรยา: ลิลเลีย (Lillia), ลูกสาว: โปปุริ (Popuri)',
    rivalName: null,
    description:
      'คุณพ่อของโปปุริ นักพฤกษศาสตร์ที่จะออกเดินทางไปหาพืชหายากในฤดูใบไม้ร่วง และกลับมาทุกวันที่ 15 ฤดูใบไม้ผลิ หากสนิทกันเขาจะมอบ Power Berry #9 ให้! (มอบข้าวโพดเพื่อรับสูตร Corn Pasta)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: '15 ฤดูใบไม้ผลิ – สิ้นฤดูร้อน',
        location: 'ภูเขา หรือร้านดอกไม้ (ออกเดินทางตลอดฤดูใบไม้ร่วง–หนาว)',
      },
    ],
    preferences: [
      { itemSlug: 'corn', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Corn Pasta' },
      { itemSlug: 'moondrop-flower', level: PreferenceLevel.LOVE },
      { itemSlug: 'medicinal-herb', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'gotz',
    nameTh: 'กอตซ์',
    nameEn: 'Gotz',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ไร่องุ่น (The Vineyard) / บาร์ตอนค่ำ',
    family: 'ภรรยา: ซาช่า (Sasha), ลูกสาว: คาเรน (Karen)',
    rivalName: null,
    description:
      'คุณพ่อขี้หงุดหงิดแต่รักครอบครัวของคาเรน เจ้าของไร่องุ่นเก่าแก่ที่กำลังซบเซา (สนิทด้วยก่อนแล้วมอบองุ่นป่า Wild Grapes เพื่อรับสูตร Steamed Clam with Wine!)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน',
        location: 'ในบ้านไร่องุ่น (Vineyard)',
      },
      {
        time: '18:00 - 23:00',
        days: 'จันทร์ - เสาร์',
        location: 'บาร์ (Bar)',
      },
    ],
    preferences: [
      { itemSlug: 'wild-grapes', level: PreferenceLevel.LOVE, note: 'ต้องสนิทก่อนแล้วมอบองุ่นป่าเพื่อรับสูตร Steamed Clam with Wine' },
      { itemSlug: 'wine', level: PreferenceLevel.LOVE },
      { itemSlug: 'large-fish', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'sasha',
    nameTh: 'ซาช่า',
    nameEn: 'Sasha',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ไร่องุ่น (The Vineyard)',
    family: 'สามี: กอตซ์ (Gotz), ลูกสาว: คาเรน (Karen)',
    rivalName: null,
    description:
      'คุณแม่ใจดีของคาเรน คอยดูแลบ้านไร่องุ่นและห่วงใยความสัมพันธ์ระหว่างกอตซ์กับคาเรน (มอบมะเขือเทศเพื่อรับสูตร Tomato Rice!)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน',
        location: 'ลานหน้าบ้านไร่องุ่น (Vineyard)',
      },
    ],
    preferences: [
      { itemSlug: 'tomato', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Tomato Rice' },
      { itemSlug: 'moondrop-flower', level: PreferenceLevel.LIKE },
      { itemSlug: 'cake', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'ellen',
    nameTh: 'คุณยายเอลเลน',
    nameEn: 'Ellen',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'เก้าอี้โยกหน้าร้านเบเกอรี่',
    family: 'หลานสาว: เอลลี่ (Elli)',
    rivalName: null,
    description:
      'คุณยายแสนอบอุ่นของเอลลี่ ชอบนั่งเก้าอี้โยกหน้าร้านเบเกอรี่ รีบมอบวอลนัตให้คุณยายตั้งแต่ปีที่ 1 เพื่อรับสูตร Walnut Cake และระวังอีเวนต์ฤดูใบไม้ผลิปีที่ 2!',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน (วันที่แดดออก)',
        location: 'เก้าอี้โยกหน้าเบเกอรี่',
      },
    ],
    preferences: [
      { itemSlug: 'walnut', level: PreferenceLevel.LOVE, note: 'ต้องให้ในปีที่ 1 เพื่อปลดล็อกสูตร Walnut Cake!' },
      { itemSlug: 'milk-s', level: PreferenceLevel.LIKE },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'kent',
    nameTh: 'เคนท์',
    nameEn: 'Kent',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'จัตุรัสหมู่บ้าน / ร้านขายยา / หน้าโบสถ์',
    family: 'คุณตา: เจ้าของร้านยา, น้องชาย: สตู (Stu)',
    rivalName: null,
    description:
      'เด็กชายจอมซนหลานเจ้าของร้านยา มักเดินเล่นกับน้องชายสตูและหนูเมย์ตามจัตุรัสหมู่บ้าน (มอบไข่ไก่เพื่อรับสูตร Spa-Poached Eggs)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน',
        location: 'จัตุรัสหมู่บ้าน / หน้าโบสถ์ / ใกล้ร้านยา',
      },
    ],
    preferences: [
      { itemSlug: 'egg', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Spa-Poached Eggs' },
      { itemSlug: 'cake', level: PreferenceLevel.LOVE },
      { itemSlug: 'strawberry', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'stu',
    nameTh: 'สตู',
    nameEn: 'Stu',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ร้านขายยา / จัตุรัสหมู่บ้าน',
    family: 'คุณตา: เจ้าของร้านยา, พี่ชาย: เคนท์ (Kent)',
    rivalName: null,
    description:
      'น้องชายตัวน้อยของเคนท์ ผู้มอบ "ลูกแก้ว (Marbles)" ให้เมื่อคุณปลูกดอก Moondrop + Pink Cat Mint 4 แปลง (เพื่อนำไปแลก Power Berry #8 กับภูติ!) และมอบสตรอว์เบอร์รีเพื่อรับสูตร Strawberry Dog',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน',
        location: 'รอบร้านขายยา / จัตุรัสหมู่บ้าน',
      },
    ],
    preferences: [
      { itemSlug: 'strawberry', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Strawberry Dog' },
      { itemSlug: 'cake', level: PreferenceLevel.LOVE },
      { itemSlug: 'moondrop-flower', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'zack',
    nameTh: 'แซ็ค',
    nameEn: 'Zack (The Shipper)',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'แวะรับผลผลิตหน้าฟาร์ม 17:00 น. / ชายหาด',
    family: 'พนักงานรับส่งผลผลิตประจำหมู่บ้าน',
    rivalName: null,
    description:
      'ชายร่างใหญ่ใจดีผู้มารับผลผลิตจากกล่องส่งของ (Shipping Bin) ในฟาร์มทุกเย็นเวลา 17:00 น. (มอบมะเขือเทศเพื่อรับสูตร Easy Tomato Soup)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '17:00',
        days: 'ทุกวัน',
        location: 'กล่องส่งของในฟาร์มของเรา (มารับของทุกเย็น)',
      },
      {
        time: '18:00 - 22:00',
        days: 'จันทร์ - เสาร์',
        location: 'บาร์ (Bar) หรือชายหาด',
      },
    ],
    preferences: [
      { itemSlug: 'tomato', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Easy Tomato Soup' },
      { itemSlug: 'wine', level: PreferenceLevel.LIKE },
      { itemSlug: 'large-fish', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'pastor-brown',
    nameTh: 'บาทหลวงบราวน์',
    nameEn: 'Pastor Brown',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'โบสถ์หมู่บ้าน (Village Church)',
    family: 'ผู้ดูแลโบสถ์และทำพิธีแต่งงานประจำหมู่บ้าน',
    rivalName: null,
    description:
      'บาทหลวงผู้เมตตาประจำโบสถ์และเป็นคนประกอบพิธีแต่งงานให้คุณและเหล่าคู่แข่ง (มอบมะเขือเทศเพื่อรับสูตร Tomato Soup)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน',
        location: 'โบสถ์หมู่บ้าน (Church)',
      },
    ],
    preferences: [
      { itemSlug: 'tomato', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Tomato Soup' },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
      { itemSlug: 'milk-s', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'midwife',
    nameTh: 'คุณป้าหมอตำแย',
    nameEn: 'Midwife',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'บ้านหมอตำแย (ใกล้จัตุรัสหมู่บ้าน)',
    family: 'หลานสาว: เมย์ (May)',
    rivalName: null,
    description:
      'คุณป้าหมอตำแยผู้ใจดีที่จะมาช่วยดูแลตอนภรรยาคุณคลอดลูก (มอบมะเขือม่วงเพื่อรับสูตร Eggplant with Miso Paste)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน',
        location: 'บ้านหมอตำแย / จัตุรัสหมู่บ้าน',
      },
    ],
    preferences: [
      { itemSlug: 'eggplant', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Eggplant with Miso Paste' },
      { itemSlug: 'medicinal-herb', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'may',
    nameTh: 'หนูเมย์',
    nameEn: 'May',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'หน้าบ้านหมอตำแย / จัตุรัสหมู่บ้าน',
    family: 'คุณยาย: หมอตำแย (Midwife)',
    rivalName: null,
    description:
      'เด็กหญิงน่ารักหลานสาวหมอตำแย มักวิ่งเล่นกับเคนท์และสตูในหมู่บ้าน (มอบมันฝรั่งเพื่อรับสูตร Potato Pancakes)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน (แดดออก)',
        location: 'จัตุรัสหมู่บ้าน / หน้าโบสถ์',
      },
    ],
    preferences: [
      { itemSlug: 'potato', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Potato Pancakes' },
      { itemSlug: 'cake', level: PreferenceLevel.LOVE },
      { itemSlug: 'moondrop-flower', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'fisherman-greg',
    nameTh: 'เกร็ก (ชาวประมง)',
    nameEn: 'Greg (The Fisherman)',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'เต็นท์ริมบึงบนภูเขา / ท่าเรือชายหาด',
    family: 'ชาวประมงมือฉมังประจำหมู่บ้าน',
    rivalName: null,
    description:
      'ชาวประมงใจดีผู้มอบ "เบ็ดตกปลา (Fishing Rod)" ให้คุณฟรีตั้งแต่เริ่มเกม! ข้อควรระวัง: เกร็กจะเดินทางออกไปและ "ไม่อยู่ในฤดูหนาว (Winter)" ดังนั้นควรรีบไปรับเบ็ดตั้งแต่ฤดูใบไม้ผลิ–ใบไม้ร่วง (มอบปลาตัวใหญ่เพื่อรับสูตร Fried Char)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '08:00 - 17:00',
        days: 'ทุกวัน (เฉพาะใบไม้ผลิ–ใบไม้ร่วง / ไม่อยู่ในฤดูหนาว)',
        location: 'เต็นท์ริมบึงบนภูเขา หรือท่าเรือชายหาด',
      },
    ],
    preferences: [
      { itemSlug: 'large-fish', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Fried Char' },
      { itemSlug: 'medium-fish', level: PreferenceLevel.LIKE },
      { itemSlug: 'wine', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'carpenters',
    nameTh: 'หัวหน้าช่างไม้และลูกมือ',
    nameEn: 'Master Carpenter & Apprentices',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'บ้านช่างไม้บนภูเขา (Carpenter\'s House)',
    family: 'หัวหน้าช่างไม้และลูกมือ 2 คน',
    rivalName: null,
    description:
      'กลุ่มช่างไม้ผู้รับจ้างต่อเติมบ้านทั้ง 6 ส่วน รวมถึงจ้างคุณทำงานสร้างสะพาน (ใบไม้ร่วง ปี 1) และบ่อน้ำพุร้อน (ฤดูหนาว ปี 1) วันละ 1,000G! แจกรวม 3 สูตรอาหาร: เห็ดป่า (หัวหน้า/ลูกมือ) และปลาขนาดกลาง (ลูกมือ)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '08:00 - 17:00',
        days: 'ทุกวัน (ยกเว้นวันอังคาร)',
        location: 'บ้านช่างไม้บนภูเขา',
      },
    ],
    preferences: [
      { itemSlug: 'mushroom', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Mushroom Rice และ Mushroom Stuffed Char' },
      { itemSlug: 'medium-fish', level: PreferenceLevel.LOVE, note: 'มอบให้ลูกมือเพื่อรับสูตร Grilled Trout with Cheese' },
      { itemSlug: 'wine', level: PreferenceLevel.LOVE },
    ],
  },
  {
    slug: 'mountain-couple',
    nameTh: 'คุณตาคุณยายร้านอาหารบนภูเขา',
    nameEn: 'Mountain Restaurant Couple (Jiji & Sydney)',
    role: NpcRole.VILLAGER,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ร้านอาหารบนภูเขา (Mountain Restaurant)',
    family: 'คู่สามีภรรยาเจ้าของร้านอาหารบนภูเขา',
    rivalName: null,
    description:
      'คุณตาจิจิและคุณยายซิดนีย์เจ้าของร้านอาหารบรรยากาศอบอุ่นบนภูเขา คุณตาแจกสูตร Pickled Turnips & Cabbage (มอบหัวไชเท้า) และคุณยายแจกสูตร Herb Rice Cake (มอบสมุนไพรกินได้ เฉพาะฤดูใบไม้ผลิ!)',
    heartEventsSummary: null,
    schedule: [
      {
        time: '09:00 - 17:00',
        days: 'ทุกวัน (แดดออก)',
        location: 'ร้านอาหารบนภูเขา (Mountain Restaurant)',
      },
    ],
    preferences: [
      { itemSlug: 'turnip', level: PreferenceLevel.LOVE, note: 'มอบให้คุณตาเพื่อรับสูตร Pickled Turnips & Cabbage' },
      { itemSlug: 'edible-herb', level: PreferenceLevel.LOVE, note: 'มอบให้คุณยายเฉพาะฤดูใบไม้ผลิ เพื่อรับสูตร Herb Rice Cake' },
    ],
  },

  // =========================================================================
  // 5. ตัวละครพิเศษ & เทพนิยาย (Special / Magical Characters)
  // =========================================================================
  {
    slug: 'harvest-sprites',
    nameTh: 'ภูติเก็บเกี่ยว',
    nameEn: 'Harvest Sprites',
    role: NpcRole.SPECIAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'ถ้ำใต้ดินบนภูเขา (เข้าทางซ้ายของสะพาน)',
    family: 'ภูติจิ๋วทั้ง 3 ตนผู้พิทักษ์ผืนดิน',
    rivalName: null,
    description:
      'เหล่าภูติจิ๋วใจดีในถ้ำบนภูเขา หากสนิทด้วยจะบอกเคล็ดลับฟื้นฟูไร่องุ่น, แลกลูกแก้ว (Marbles) เป็น Power Berry #8 และมอบเห็ดป่าเพื่อรับสูตร Mushroom Salsa!',
    heartEventsSummary: null,
    schedule: [
      {
        time: 'ตลอดทั้งวัน',
        days: 'ทุกวัน',
        location: 'ถ้ำภูติเก็บเกี่ยว (Harvest Sprite Cave)',
      },
    ],
    preferences: [
      { itemSlug: 'mushroom', level: PreferenceLevel.LOVE, note: 'ปลดล็อกสูตร Mushroom Salsa!' },
      { itemSlug: 'marbles', level: PreferenceLevel.LOVE, note: 'มอบให้ภูติตัวขวาสุดเพื่อแลก Power Berry #8!' },
      { itemSlug: 'veryberry', level: PreferenceLevel.LOVE },
      { itemSlug: 'cake', level: PreferenceLevel.LOVE },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'harvest-goddess',
    nameTh: 'เทพธิดาเก็บเกี่ยว',
    nameEn: 'Harvest Goddess',
    role: NpcRole.SPECIAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'บ่อน้ำเทพธิดาบนภูเขา (Goddess Pond)',
    family: 'เทพีผู้คุ้มครองหมู่บ้านฟลาวเวอร์บัด',
    rivalName: null,
    description:
      'เทพธิดาผู้สิงสถิตในบ่อน้ำศักดิ์สิทธิ์บนภูเขา โยนผลผลิตจากฟาร์มลงบ่อในวันที่แดดออกเพื่อขอพรได้ — เลือก "Strength" ตอนพลังเต็มเพื่อรับ Power Berry #2!',
    heartEventsSummary: null,
    schedule: [
      {
        time: 'กลางวัน (วันที่แดดออก)',
        days: 'ทุกวัน',
        location: 'บ่อน้ำเทพธิดาบนภูเขา (โยนผลผลิตลงน้ำเพื่อเรียก)',
      },
    ],
    preferences: [
      { itemSlug: 'strawberry', level: PreferenceLevel.LOVE },
      { itemSlug: 'turnip', level: PreferenceLevel.LIKE },
      { itemSlug: 'egg', level: PreferenceLevel.LIKE },
      { itemSlug: 'moondrop-flower', level: PreferenceLevel.LIKE },
    ],
  },
  {
    slug: 'kappa',
    nameTh: 'กัปปะ',
    nameEn: 'Kappa',
    role: NpcRole.SPECIAL,
    birthdaySeason: null,
    birthdayDay: null,
    location: 'บึงตกปลาบนภูเขา (Fisherman Pond)',
    family: 'ภูติพรายน้ำลึกลับแห่งบึงบนภูเขา',
    rivalName: null,
    description:
      'ภูติน้ำสีเขียวที่อาศัยอยู่ในบึงเล็กข้างเต็นท์ชาวประมง โยน "ปลาตัวใหญ่" เพื่อรับ Power Berry #10 และโยน "ปลาเล็กหรือกลาง" เพื่อรับ Blue Power Berry!',
    heartEventsSummary: null,
    schedule: [
      {
        time: 'กลางวัน (ทุกฤดูยกเว้นฤดูหนาวที่บึงแข็ง)',
        days: 'ทุกวัน',
        location: 'บึงตกปลาบนภูเขา (โยนปลาลงน้ำเพื่อเรียก)',
      },
    ],
    preferences: [
      { itemSlug: 'large-fish', level: PreferenceLevel.LOVE, note: 'แลกรับ Power Berry #10!' },
      { itemSlug: 'medium-fish', level: PreferenceLevel.LOVE, note: 'แลกรับ Blue Power Berry!' },
      { itemSlug: 'small-fish', level: PreferenceLevel.LOVE, note: 'แลกรับ Blue Power Berry!' },
    ],
  },
];
