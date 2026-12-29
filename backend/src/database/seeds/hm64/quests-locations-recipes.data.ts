import {
  CommentTargetType,
  LocationCategory,
  QuestType,
  Season,
} from '../../../common/enums/wiki.enums';

export interface QuestSeed {
  slug: string;
  titleTh: string;
  titleEn: string;
  type: QuestType;
  season: Season;
  day: string | null;
  location: string | null;
  conditions: string;
  steps: string[];
  reward: string;
  description: string;
  missable: boolean;
  sortOrder: number;
  relatedNpcSlug?: string;
  relatedItemSlug?: string;
}

export interface LocationSeed {
  slug: string;
  nameTh: string;
  nameEn: string;
  category: LocationCategory;
  ownerName: string | null;
  openHours: string;
  closedDays: string;
  services: string[];
  description: string;
}

export interface RecipeSeed {
  slug: string;
  nameTh: string;
  nameEn: string;
  ingredients: string[];
  utensils: string[];
  howToUnlock: string;
  effect: string;
  notes?: string;
}

export interface CommentSeed {
  targetType: CommentTargetType;
  targetKey: string;
  authorName: string;
  content: string;
  likesCount: number;
  isPinned?: boolean;
  replies?: { authorName: string; content: string }[];
}

export const HM64_QUESTS: QuestSeed[] = [
  {
    slug: 'free-horse-from-doug',
    titleTh: 'รับลูกม้าฟรีจากดั๊ก',
    titleEn: 'Get Free Horse from Doug',
    type: QuestType.QUEST,
    season: Season.SPRING,
    day: 'ต้นฤดูใบไม้ผลิ ปีที่ 1',
    location: 'Green Ranch',
    conditions: 'เดินเข้าไปคุยกับดั๊กที่ลานฟาร์มสัตว์ Green Ranch ในฤดูใบไม้ผลิปีแรก',
    steps: [
      'เดินไปที่ฟาร์มสัตว์ Green Ranch (ด้านตะวันออกของฟาร์มเรา)',
      'คุยกับดั๊ก (Doug) ที่ยืนอยู่ใกล้ลูกม้า',
      'ตอบตกลงรับเลี้ยงลูกม้าและตั้งชื่อให้เรียบร้อย',
    ],
    reward: 'ลูกม้า (Horse) ฟรี 1 ตัว สำหรับขี่ ส่งของ และลงแข่งม้า',
    description: 'เควสต์เริ่มต้นที่ควรทำตั้งแต่วันแรกๆ ของปีที่ 1 เพื่อเริ่มสะสมหัวใจม้าให้ทันงานแข่งม้าปีที่ 2',
    missable: false,
    sortOrder: 1,
    relatedNpcSlug: 'doug',
  },
  {
    slug: 'music-box-treasure',
    titleTh: 'ขุดกล่องดนตรีโบราณใต้ต้นไม้',
    titleEn: 'Broken Music Box Treasure',
    type: QuestType.SECRET,
    season: Season.ALL,
    day: 'ทำได้ทุกวัน',
    location: 'ใต้ต้นไม้ใหญ่ในฟาร์ม → ร้านของริค',
    conditions: 'มีจอบ (Hoe) และรู้จักริค (Rick)',
    steps: [
      'เดินไปที่ต้นไม้ใหญ่ทางทิศตะวันออกเฉียงเหนือในฟาร์มของเรา (ใกล้แปลงดิน)',
      'ใช้จอบขุดบริเวณด้านหน้า/ใต้ร่มไม้ (ประมาณ 2 ช่องจากลำต้น) จะเจอกล่องดนตรีพัง',
      'นำ Broken Music Box ไปยื่นให้ริค (Rick) ที่ร้านอุปกรณ์ (จันทร์-ศุกร์ 10:00-18:00 น.)',
      'ริคจะซ่อมให้ฟรีกลายเป็น Music Box ที่มอบให้สาวๆ เพื่อเพิ่มความรักมหาศาล!',
    ],
    reward: 'กล่องดนตรี (Music Box) — และวันถัดไปสามารถกลับมาขุดซ้ำได้เรื่อยๆ!',
    description: 'หนึ่งในไอเทมลับที่ดีที่สุดใน Harvest Moon 64 ช่วยปั๊มหัวใจสาวๆ ได้รวดเร็วมาก',
    missable: false,
    sortOrder: 2,
    relatedNpcSlug: 'rick',
    relatedItemSlug: 'music-box',
  },
  {
    slug: 'vineyard-restoration',
    titleTh: 'กอบกู้ไร่องุ่นของคาเรน (Door to Heaven)',
    titleEn: 'Restore the Vineyard (Door to Heaven)',
    type: QuestType.QUEST,
    season: Season.FALL,
    day: 'ฤดูใบไม้ร่วง ปีที่ 1–2',
    location: 'ไร่องุ่น (Vineyard) → ถ้ำภูติเก็บเกี่ยว',
    conditions: 'สนิทกับคาเรน (หัวใจฟ้าขึ้นไป) และสนิทกับภูติเก็บเกี่ยว (Harvest Sprites)',
    steps: [
      'ไปเยี่ยมไร่องุ่นและคุยกับคาเรนกับไคจนทราบเรื่องต้นองุ่นที่เหี่ยวเฉา',
      'นำของไปให้ภูติเก็บเกี่ยวในถ้ำจนสนิท พวกเขาจะเล่าถึงไวน์ในตำนาน "Door to Heaven"',
      'นำขวดเปล่าไปเก็บไวน์ Door to Heaven ที่ห้องใต้ดินไร่องุ่นแล้วทำพิธีที่ต้นองุ่น',
      'ในฤดูใบไม้ร่วงถัดไป ต้นองุ่นจะกลับมามีชีวิตและช่วยไม่ให้คาเรนย้ายออกจากหมู่บ้าน!',
    ],
    reward: 'ไร่องุ่นกลับมาผลิตไวน์ได้ + คาเรนอยู่ในหมู่บ้านถาวร + คะแนนประเมินฟาร์ม',
    description: 'เควสต์เนื้อเรื่องใหญ่ที่พลาดได้ หากไม่ทำและไม่จีบคาเรน เธออาจย้ายออกจากเมืองไปในฤดูใบไม้ผลิปีที่ 2',
    missable: true,
    sortOrder: 3,
    relatedNpcSlug: 'karen',
  },
  {
    slug: 'pb-farm-dig',
    titleTh: 'Power Berry #1: ขุดดินในฟาร์ม',
    titleEn: 'Power Berry #1 (Digging on Farm)',
    type: QuestType.POWER_BERRY,
    season: Season.ALL,
    day: 'ทุกวัน (ยกเว้นฤดูหนาวที่หิมะตก)',
    location: 'พื้นที่ดินในฟาร์มของเรา',
    conditions: 'ใช้จอบขุดดินในฟาร์มไปเรื่อยๆ',
    steps: [
      'เตรียมจอบ (Hoe) และพลัง Stamina ให้พร้อม',
      'ขุดแปลงดินในฟาร์ม (สุ่มโอกาสโผล่ขึ้นมาเมื่อขุดดิน)',
    ],
    reward: 'Power Berry (+Max Stamina ถาวร)',
    description: 'Power Berry ลูกแรกที่หาง่ายที่สุด มักเจอระหว่างขุดแปลงปลูกผักในช่วงฤดูใบไม้ผลิปีแรก',
    missable: false,
    sortOrder: 4,
    relatedItemSlug: 'power-berry',
  },
  {
    slug: 'pb-goddess-pond',
    titleTh: 'Power Berry #2: ถวายของเทพธิดา',
    titleEn: 'Power Berry #2 (Harvest Goddess Offering)',
    type: QuestType.POWER_BERRY,
    season: Season.ALL,
    day: 'ทุกวัน (วันที่อากาศแจ่มใส)',
    location: 'บ่อน้ำเทพธิดาบนภูเขา (Goddess Pond)',
    conditions: 'มีผลผลิตจากฟาร์ม (เช่น ผัก ไข่ นม) หรือดอกไม้',
    steps: [
      'เดินไปที่บ่อน้ำด้านบนของภูเขา',
      'โยนผลผลิตจากฟาร์มลงไปในน้ำเพื่อเรียกเทพธิดา (Harvest Goddess)',
      'เมื่อเทพธิดาถามความปรารถนา ให้เลือก "ขอพลัง (Strength)"',
    ],
    reward: 'Power Berry (+Max Stamina ถาวร)',
    description: 'รับได้ 1 ครั้งจากการถวายของให้เทพธิดาและเลือกขอพรด้านพลังกาย',
    missable: false,
    sortOrder: 5,
    relatedItemSlug: 'power-berry',
  },
  {
    slug: 'pb-horse-race',
    titleTh: 'Power Berry #3: แลกเหรียญงานแข่งม้า',
    titleEn: 'Power Berry #3 (Horse Race Medals)',
    type: QuestType.POWER_BERRY,
    season: Season.SPRING,
    day: '17 ฤดูใบไม้ผลิ / 28 ฤดูใบไม้ร่วง',
    location: 'จัตุรัสหมู่บ้าน (งานแข่งม้า)',
    conditions: 'สะสมเหรียญเดิมพันงานแข่งม้าให้ครบ 900 เหรียญ',
    steps: [
      'เตรียมเงินไปเดิมพันม้าในงานแข่งม้า (17 Spring หรือ 28 Fall)',
      'สะสมเหรียญรางวัลให้ครบ 900 เหรียญ (เก็บข้ามปีได้)',
      'นำไปแลก Power Berry ที่เคาน์เตอร์แลกของรางวัล',
    ],
    reward: 'Power Berry (+Max Stamina ถาวร)',
    description: 'คุ้มค่าที่สุดในบรรดาของแลกเหรียญงานแข่งม้า แนะนำให้แลกเป็นชิ้นแรก',
    missable: false,
    sortOrder: 6,
    relatedItemSlug: 'power-berry',
  },
  {
    slug: 'pb-winter-mine',
    titleTh: 'Power Berry #4: ขุดในเหมืองฤดูหนาว',
    titleEn: 'Power Berry #4 (Winter Mine)',
    type: QuestType.POWER_BERRY,
    season: Season.WINTER,
    day: 'ตลอดฤดูหนาว',
    location: 'เหมืองใต้ดินบนภูเขา (เข้าได้เฉพาะฤดูหนาว)',
    conditions: 'รอถึงฤดูหนาวและนำจอบเข้าไปขุดในเหมือง',
    steps: [
      'เดินไปที่ถ้ำเหมืองบนภูเขา (เปิดเฉพาะฤดูหนาว)',
      'ใช้จอบขุดพื้นดินภายในเหมืองไปเรื่อยๆ จะพบ Power Berry ซ่อนอยู่',
    ],
    reward: 'Power Berry (+Max Stamina ถาวร)',
    description: 'ระหว่างขุดหา Power Berry ในเหมืองยังได้แร่ Rare Metal เอาไปขายทำเงินได้ด้วย',
    missable: false,
    sortOrder: 7,
    relatedItemSlug: 'power-berry',
  },
  {
    slug: 'blue-power-berry-kappa',
    titleTh: 'Blue Power Berry: กัปปะแห่งบึงฤดูหนาว',
    titleEn: 'Blue Power Berry (Kappa Event)',
    type: QuestType.POWER_BERRY,
    season: Season.WINTER,
    day: 'ฤดูหนาว (เวลา 12:00 - 17:00 น.)',
    location: 'บึงบนภูเขา (Fisherman Pond)',
    conditions: 'มีปลาตัวใหญ่ (Large Fish) อยู่ในมือ',
    steps: [
      'ตกปลาตัวใหญ่ (Large Fish) เตรียมไว้',
      'ไปยืนริมบึงบนภูเขาในฤดูหนาว แล้วโยนปลาตัวใหญ่ลงน้ำ',
      'กัปปะ (Kappa) จะโผล่ขึ้นมามอบ Blue Power Berry ให้!',
    ],
    reward: 'Blue Power Berry (ลดความเหนื่อยล้าเวลาทำงานกลางสายฝน)',
    description: 'ไอเทมลับระดับตำนานที่มีเพียงชิ้นเดียวในเกม ช่วยให้ทำงานวันฝนตกได้สบายขึ้นมาก',
    missable: false,
    sortOrder: 8,
    relatedItemSlug: 'blue-power-berry',
  },
  {
    slug: 'festival-sowing',
    titleTh: 'เทศกาลหว่านเมล็ด (Sowing Festival)',
    titleEn: 'Sowing Festival',
    type: QuestType.FESTIVAL,
    season: Season.SPRING,
    day: 'วันที่ 8 ฤดูใบไม้ผลิ',
    location: 'จัตุรัสหมู่บ้าน',
    conditions: 'เข้าร่วมงานเวลา 10:00 - 15:00 น.',
    steps: [
      'ไปที่จัตุรัสหมู่บ้านเพื่อสุ่มเลือกผู้ที่จะได้เป็นราชา (Harvest King)',
      'หากได้เป็นราชา จะได้ขึ้นบอลลูนชมวิวหมู่บ้านพร้อมรับรูปถ่ายลงอัลบั้ม!',
    ],
    reward: 'รูปถ่ายบอลลูน (Sowing Festival Photo) + เพิ่มมิตรภาพชาวเมือง',
    description: 'เทศกาลต้นปีที่ปลดล็อกหนึ่งใน 16 รูปถ่ายของอัลบั้มความทรงจำ',
    missable: false,
    sortOrder: 9,
  },
  {
    slug: 'festival-flower',
    titleTh: 'เทศกาลดอกไม้ (Flower Festival)',
    titleEn: 'Flower Festival',
    type: QuestType.FESTIVAL,
    season: Season.SPRING,
    day: 'วันที่ 23 ฤดูใบไม้ผลิ',
    location: 'จัตุรัสหมู่บ้าน',
    conditions: 'เข้าร่วมงานเวลา 10:00 - 15:00 น.',
    steps: [
      'คุยกับชาวเมืองและโหวตเทพีดอกไม้ (Flower Goddess)',
      'ชวนสาวที่ต้องการเต้นรำเพื่อเพิ่มแต้มความรักอย่างมาก',
      'แวะคุยกับพ่อค้าเร่ในงานเพื่อซื้อของพิเศษได้',
    ],
    reward: 'เพิ่มแต้มความรักสาวที่เต้นรำด้วยอย่างมหาศาล',
    description: 'โอกาสทองในการเร่งระดับหัวใจสาวที่จีบในช่วงปลายฤดูใบไม้ผลิ',
    missable: false,
    sortOrder: 10,
  },
  {
    slug: 'festival-sea',
    titleTh: 'เทศกาลแข่งว่ายน้ำ (Sea Festival)',
    titleEn: 'Sea Festival (Swimming Contest)',
    type: QuestType.FESTIVAL,
    season: Season.SUMMER,
    day: 'วันที่ 24 ฤดูร้อน',
    location: 'ชายหาด (Beach)',
    conditions: 'ไปที่ชายหาดเวลา 10:00 - 15:00 น.',
    steps: [
      'ลงสมัครแข่งขันว่ายน้ำกับชาวเมือง',
      'กดปุ่ม A สลับหายใจเป็นจังหวะ (อย่ากดรัวจนหมดแรงก่อนถึงเส้นชัย)',
      'เข้าเส้นชัยเป็นอันดับ 1 เพื่อรับรูปถ่ายและรางวัล!',
    ],
    reward: 'รูปถ่ายชนะว่ายน้ำ (Swim Festival Photo) + ตุ๊กตาของแต่งบ้าน',
    description: 'มินิเกมสุดมันส์ประจำฤดูร้อนที่ต้องจับจังหวะการหายใจให้แม่นยำ',
    missable: false,
    sortOrder: 11,
  },
  {
    slug: 'festival-cow',
    titleTh: 'เทศกาลประกวดวัว (Cow Festival)',
    titleEn: 'Cow Festival',
    type: QuestType.FESTIVAL,
    season: Season.FALL,
    day: 'วันที่ 4 ฤดูใบไม้ร่วง',
    location: 'ฟาร์ม Green Ranch',
    conditions: 'ส่งวัวโตเต็มวัยที่มีหัวใจสูง (8–10 ดวง) เข้าประกวดเมื่อดั๊กมาถามวันที่ 3 Fall',
    steps: [
      'วันที่ 3 ฤดูใบไม้ร่วง ดั๊กจะมาถามหน้าฟาร์มว่าจะส่งวัวตัวไหนเข้าประกวด',
      'เลือกวัวโตเต็มวัยที่มีหัวใจสูงที่สุด',
      'วันที่ 4 ไปที่ Green Ranch เพื่อร่วมงานและรับผลตัดสิน',
    ],
    reward: 'วัวที่ชนะจะให้นมสีทอง (Milk G 500G/วัน) + รูปถ่ายชนะประกวดวัว!',
    description: 'เทศกาลทำเงินระยะยาว เพราะวัวที่ชนะจะผลิตนมทองให้ตลอดชีวิต',
    missable: false,
    sortOrder: 12,
    relatedItemSlug: 'milk-g',
  },
  {
    slug: 'festival-egg',
    titleTh: 'เทศกาลหาไข่ (Egg Festival)',
    titleEn: 'Egg Festival',
    type: QuestType.FESTIVAL,
    season: Season.FALL,
    day: 'วันที่ 20 ฤดูใบไม้ร่วง',
    location: 'จัตุรัสหมู่บ้าน',
    conditions: 'ไปร่วมงานที่จัตุรัสหมู่บ้าน',
    steps: [
      'ฟังคำใบ้สีไข่ที่นายกเทศมนตรีประกาศ',
      'วิ่งไปเก็บไข่สีที่ตรงกันให้เร็วที่สุดก่อนคู่แข่ง',
      'ชนะให้ครบทุกรอบเพื่อคว้าชัยชนะ',
    ],
    reward: 'Power Berry (ครั้งแรกที่ชนะ)',
    description: 'อีกหนึ่งช่องทางสำคัญในการเก็บ Power Berry ให้ครบ 10 ลูก',
    missable: false,
    sortOrder: 13,
    relatedItemSlug: 'power-berry',
  },
  {
    slug: 'festival-dog-race',
    titleTh: 'การแข่งสุนัขฤดูหนาว (Dog Race)',
    titleEn: 'Dog Race',
    type: QuestType.FESTIVAL,
    season: Season.WINTER,
    day: 'วันที่ 19 ฤดูหนาว',
    location: 'จัตุรัสหมู่บ้าน',
    conditions: 'ฝึกและอุ้มสุนัขทุกวันให้หัวใจสูง (แนะนำ 8–10 ดวง)',
    steps: [
      'วันที่ 18 ฤดูหนาว ดั๊กจะมาชวนส่งสุนัขลงแข่ง',
      'วันที่ 19 ไปร่วมเชียร์สุนัขในจัตุรัสหมู่บ้าน',
    ],
    reward: 'รูปถ่ายชนะแข่งสุนัข (Dog Race Photo)',
    description: 'คุ้มค่ามากสำหรับการอุ้มสุนัขทักทายทุกวันตั้งแต่วันแรกของเกม',
    missable: false,
    sortOrder: 14,
  },
  {
    slug: 'photo-maria-firefly',
    titleTh: 'อัลบั้มรูป: ชมหิ่งห้อยกับมาเรีย',
    titleEn: 'Photo: Maria & the Fireflies',
    type: QuestType.PHOTO_EVENT,
    season: Season.SUMMER,
    day: 'วันที่ 1–10 ฤดูร้อน',
    location: 'ภูเขา (Mountain)',
    conditions: 'มาเรียมีหัวใจสีชมพู (Pink Heart) และยังไม่แต่งงาน',
    steps: [
      'ทำให้มาเรียมีหัวใจสีชมพูให้ทันก่อนวันที่ 10 ฤดูร้อน',
      'เดินขึ้นไปบนภูเขาในคืนวันที่ 1–10 ฤดูร้อน จะเกิดอีเวนต์พิเศษกับมาเรีย',
    ],
    reward: 'รูปถ่ายหิ่งห้อยของมาเรีย (1 ใน 16 รูปอัลบั้ม)',
    description: 'หนึ่งในรูปถ่ายประจำตัวสาวๆ ที่พลาดไม่ได้สำหรับสายเก็บอัลบั้มครบ 100%',
    missable: true,
    sortOrder: 15,
    relatedNpcSlug: 'maria',
  },
  {
    slug: 'photo-party-picture',
    titleTh: 'อัลบั้มรูปสูงสุด: Party Picture (ประเมินปีที่ 3)',
    titleEn: 'Photo: Party Picture (Year 3 Evaluation)',
    type: QuestType.PHOTO_EVENT,
    season: Season.SUMMER,
    day: 'วันที่ 1 ฤดูร้อน ปีที่ 3',
    location: 'ฟาร์มของเรา',
    conditions:
      'ผ่านเกณฑ์ประเมินขั้นสูงของคุณพ่อ: แต่งงานและมีลูก, สัตว์หัวใจสูง, ต่อเติมบ้านครบ, สนิทกับชาวเมืองหลายคน, เก็บพืชผลและหัวใจม้า/หมาสูง',
    steps: [
      'วางแผนฟาร์มให้ดีตั้งแต่ปีที่ 1–2 (รีบแต่งงานก่อนกลางปีที่ 2 เพื่อให้มีลูกทันปีที่ 3)',
      'ต่อเติมบ้านครบทุกส่วนรวมถึงเรือนกระจกและเตียงเด็ก',
      'ทำมิตรภาพกับชาวเมือง สาวๆ สัตว์เลี้ยง และขุด/ส่งผลผลิตให้มากที่สุด',
      'วันที่ 1 ฤดูร้อน ปีที่ 3 คุณพ่อจะมาประเมินและจัดงานเลี้ยงถ่ายรูปหมู่ทั้งหมู่บ้าน!',
    ],
    reward: 'รูปถ่ายระดับตำนาน "Party Picture" — ฉากจบที่ดีที่สุดของ Harvest Moon 64!',
    description: 'เป้าหมายสูงสุดของชาวไร่ Harvest Moon 64 ทุกคน!',
    missable: true,
    sortOrder: 16,
  },
];

export const HM64_LOCATIONS: LocationSeed[] = [
  {
    slug: 'flower-shop',
    nameTh: 'ร้านดอกไม้',
    nameEn: 'Flower Shop',
    category: LocationCategory.SHOP,
    ownerName: 'ลิลเลีย (Lillia) และโปปุริ (Popuri)',
    openHours: '09:00 - 17:00 น.',
    closedDays: 'ปิดวันเสาร์และวันอาทิตย์',
    services: [
      'ขายเมล็ดผักประจำฤดูกาล (หัวไชเท้า มันฝรั่ง กะหล่ำปลี มะเขือเทศ ข้าวโพด มะเขือม่วง)',
      'ขายเมล็ดดอกไม้ (Moondrop / Pink Cat Mint)',
      'ขายเมล็ดหญ้าเลี้ยงสัตว์ (Grass Seeds 500G)',
      'ขายเมล็ดสตรอว์เบอร์รี (เฉพาะฤดูหนาว 500G)',
    ],
    description: 'ร้านสำคัญอันดับ 1 สำหรับชาวไร่ อยู่ทางตอนเหนือของจัตุรัสหมู่บ้าน',
  },
  {
    slug: 'bakery',
    nameTh: 'ร้านเบเกอรี่',
    nameEn: 'Bakery',
    category: LocationCategory.SHOP,
    ownerName: 'เจฟฟ์ (Jeff) และเอลลี่ (Elli)',
    openHours: '09:00 - 17:00 น.',
    closedDays: 'ปิดวันจันทร์',
    services: [
      'ขายเค้ก (Cake 300G) — ของขวัญยอดฮิตสำหรับสาวๆ',
      'ขายขนมปัง (Bread) และคุกกี้ (Cookie)',
      'ซื้อกลับบ้านหรือกินเติมพลังที่ร้านได้',
    ],
    description: 'ร้านขนมหอมกรุ่นกลางหมู่บ้าน เป็นที่ทำงานประจำของเอลลี่',
  },
  {
    slug: 'ricks-tool-shop',
    nameTh: 'ร้านอุปกรณ์ของริค',
    nameEn: "Rick's Tool Shop",
    category: LocationCategory.SHOP,
    ownerName: 'ริค (Rick)',
    openHours: '10:00 - 18:00 น.',
    closedDays: 'ปิดวันเสาร์และวันอาทิตย์',
    services: [
      'ขายแปรงขัดขน (Brush 600G), เครื่องรีดนม (Milker 1,800G), กรรไกรตัดขนแกะ (Clippers 1,000G)',
      'ขายแจกันดอกไม้ (Vase) และพรมตกแต่งบ้าน',
      'ขายขนนกสีฟ้า (Blue Feather 980G) สำหรับขอแต่งงาน',
      'ซ่อมกล่องดนตรีพัง (Broken Music Box) ให้ฟรี!',
    ],
    description: 'ร้านอุปกรณ์เกษตรและของประดิษฐ์ ตั้งอยู่ด้านตะวันตกของจัตุรัสหมู่บ้าน',
  },
  {
    slug: 'potion-shop',
    nameTh: 'ร้านขายยาสมุนไพร',
    nameEn: 'Potion Shop',
    category: LocationCategory.SHOP,
    ownerName: 'เจ้าของร้านยา (Potion Shop Dealer)',
    openHours: '09:00 - 17:00 น.',
    closedDays: 'ปิดวันเสาร์และวันอาทิตย์',
    services: [
      'ขายยาเพิ่มพลัง (Vitamin / Bodigizer)',
      'ขายยารักษาอาการป่วยสัตว์เลี้ยง (Animal Medicine 1,000G)',
      'ขายยาเร่งโตและสมุนไพรบำรุงกำลัง',
    ],
    description: 'อย่าลืมซื้อยาสัตว์ติดกระเป๋าไว้ 1–2 ขวดเสมอ เผื่อสัตว์ป่วยตรงกับวันเสาร์-อาทิตย์ที่ร้านปิด!',
  },
  {
    slug: 'green-ranch',
    nameTh: 'ฟาร์มสัตว์กรีนแรนช์',
    nameEn: 'Green Ranch',
    category: LocationCategory.FARM,
    ownerName: 'ดั๊ก (Doug), แอน (Ann) และเกรย์ (Gray)',
    openHours: '08:00 - 17:00 น.',
    closedDays: 'ปิดวันพฤหัสบดี',
    services: [
      'ขายไก่ (1,500G), แกะ (4,000G), วัว (6,000G)',
      'ขายอาหารไก่ (Chicken Feed) และอาหารวัว/แกะ (Fodder)',
      'ขายยาผสมพันธุ์ (Miracle Potion) สำหรับวัวและแกะ',
      'รับลูกม้าฟรีจากดั๊กในฤดูใบไม้ผลิปีแรก',
    ],
    description: 'ฟาร์มปศุสัตว์ขนาดใหญ่ทางทิศตะวันออกของฟาร์มเรา',
  },
  {
    slug: 'bar',
    nameTh: 'บาร์ประจำหมู่บ้าน',
    nameEn: 'Village Bar',
    category: LocationCategory.SHOP,
    ownerName: 'ดยุค (Duke)',
    openHours: '18:00 - 24:00 น.',
    closedDays: 'ปิดวันอาทิตย์',
    services: [
      'ขายไวน์ (Wine 300G) และเครื่องดื่มต่างๆ',
      'แหล่งรวมตัวของชาวเมืองและคาเรนในช่วงค่ำ',
      'ฝึกความคอแข็งสำหรับการแข่งดื่มวันปีใหม่',
    ],
    description: 'สถานที่พบปะสังสรรค์ยามค่ำคืน เป็นจุดหาตัวคาเรน ดั๊ก และช่างไม้ได้ง่ายมาก',
  },
  {
    slug: 'library',
    nameTh: 'ห้องสมุดหมู่บ้าน',
    nameEn: 'Village Library',
    category: LocationCategory.TOWN,
    ownerName: 'มาเรีย (Maria)',
    openHours: '09:00 - 17:00 น.',
    closedDays: 'ปิดวันจันทร์ และปิดตลอดฤดูร้อน',
    services: [
      'อ่านหนังสือแนะนำการทำฟาร์ม สัตว์เลี้ยง และตำนานหมู่บ้าน',
      'พบและมอบของขวัญให้มาเรียได้ทุกวันทำการ',
    ],
    description: 'ห้องสมุดอันเงียบสงบติดกับบ้านนายกเทศมนตรี',
  },
  {
    slug: 'vineyard',
    nameTh: 'ไร่องุ่น',
    nameEn: 'The Vineyard',
    category: LocationCategory.FARM,
    ownerName: 'กอตซ์ (Gotz), ซาช่า (Sasha), คาเรน (Karen) และไค (Kai)',
    openHours: '08:00 - 17:00 น.',
    closedDays: 'เปิดทุกวัน',
    services: [
      'พบคาเรนและไคในช่วงกลางวัน',
      'สถานที่ทำเควสต์กอบกู้ต้นองุ่น (Door to Heaven)',
    ],
    description: 'ไร่องุ่นเก่าแก่ทางใต้ของหมู่บ้านที่มีประวัติศาสตร์ยาวนาน',
  },
  {
    slug: 'carpenters-house',
    nameTh: 'บ้านช่างไม้บนภูเขา',
    nameEn: "Carpenter's House",
    category: LocationCategory.HOUSE,
    ownerName: 'หัวหน้าช่างไม้และลูกมือ 2 คน',
    openHours: '08:00 - 17:00 น.',
    closedDays: 'ปิดวันอังคารและวันฝนตกบางวัน',
    services: [
      'รับจ้างต่อเติมบ้าน (ห้องครัว ห้องน้ำ บันได เฉลียง เตียงเด็ก เรือนกระจก)',
      'จ้างทำงานพิเศษสร้างสะพาน (ฤดูใบไม้ร่วง) และบ่อน้ำพุร้อน (ฤดูหนาว) วันละ 1,000G!',
    ],
    description: 'ตั้งอยู่บนภูเขาใกล้สะพานข้ามแม่น้ำ อย่าลืมแวะเอาไม้มาสะสมและคุยกับช่างไม้บ่อยๆ',
  },
  {
    slug: 'mountain-and-pond',
    nameTh: 'ภูเขาและบึงตกปลา',
    nameEn: 'Mountain & Fisherman Pond',
    category: LocationCategory.NATURE,
    ownerName: 'ชาวประมง / ภูติเก็บเกี่ยว / เทพธิดา',
    openHours: 'เปิดตลอด 24 ชั่วโมง',
    closedDays: 'ไม่มีวันหยุด',
    services: [
      'เก็บของป่าฟรีตามฤดู (เบอร์รี ดอกไม้ เห็ด องุ่นป่า วอลนัต) และตัดตอไม้',
      'ขอรับเบ็ดตกปลาฟรีจากชาวประมงที่เต็นท์ริมบึง',
      'ถวายของเทพธิดา, เยี่ยมถ้ำภูติเก็บเกี่ยว, ขุดเหมืองฤดูหนาว และแช่บ่อน้ำพุร้อน',
    ],
    description: 'แหล่งทรัพยากรฟรีที่สำคัญที่สุดสำหรับทำเงินต้นเกมและปลดล็อกอีเวนต์ลับมากมาย',
  },
];

export const HM64_RECIPES: RecipeSeed[] = [
  {
    slug: 'cream-of-turnip-stew',
    nameTh: 'สตูว์ครีมหัวไชเท้า',
    nameEn: 'Cream of Turnip Stew',
    ingredients: ['หัวไชเท้า (Turnip)', 'นมวัว (Milk)', 'เนย'],
    utensils: ['ห้องครัว (Kitchen)', 'หม้อต้ม'],
    howToUnlock: 'มอบหัวไชเท้า (Turnip) ให้ป้าแอนนา (Anna) ที่บ้านนายกเทศมนตรี',
    effect: 'บันทึกในสมุดสูตรอาหาร (1 ใน 35 สูตร)',
    notes: 'เป็นสูตรเริ่มต้นที่ปลดล็อกได้ตั้งแต่วันแรกๆ ของฤดูใบไม้ผลิ',
  },
  {
    slug: 'easy-tomato-soup',
    nameTh: 'ซุปมะเขือเทศอย่างง่าย',
    nameEn: 'Easy Tomato Soup',
    ingredients: ['มะเขือเทศ (Tomato)', 'เกลือ/เครื่องเทศ'],
    utensils: ['ห้องครัว (Kitchen)', 'หม้อต้ม'],
    howToUnlock: 'มอบมะเขือเทศ (Tomato) ให้ซาช่า (Sasha) ที่ไร่องุ่น',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'tomato-rice',
    nameTh: 'ข้าวผัดมะเขือเทศ',
    nameEn: 'Tomato Rice',
    ingredients: ['มะเขือเทศ (Tomato)', 'ข้าวสวย', 'หัวหอม'],
    utensils: ['ห้องครัว (Kitchen)', 'กระทะ'],
    howToUnlock: 'มอบมะเขือเทศ (Tomato) ให้ลิลเลีย (Lillia) ที่ร้านดอกไม้',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'corn-fritter',
    nameTh: 'ข้าวโพดชุบแป้งทอด',
    nameEn: 'Corn Fritter',
    ingredients: ['ข้าวโพด (Corn)', 'ไข่ไก่ (Egg)', 'แป้งสาลี'],
    utensils: ['ห้องครัว (Kitchen)', 'กระทะทอด'],
    howToUnlock: 'มอบข้าวโพด (Corn) ให้แอน (Ann) ที่ Green Ranch',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'stuffed-omelet',
    nameTh: 'ออมเล็ตสอดไส้',
    nameEn: 'Stuffed Omelet',
    ingredients: ['ไข่ไก่ (Egg)', 'นมวัว (Milk)', 'ผักตามชอบ'],
    utensils: ['ห้องครัว (Kitchen)', 'กระทะ'],
    howToUnlock: 'มอบไข่ไก่ (Egg) ให้เอลลี่ (Elli) ที่ร้านเบเกอรี่',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'mashed-potatoes',
    nameTh: 'มันบดเนยสด',
    nameEn: 'Mashed Potatoes',
    ingredients: ['มันฝรั่ง (Potato)', 'นมวัว (Milk)'],
    utensils: ['ห้องครัว (Kitchen)'],
    howToUnlock: 'มอบมันฝรั่ง (Potato) ให้ดั๊ก (Doug) หรือชาวเมือง',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'pickled-turnips-cabbage',
    nameTh: 'ผักดองกะหล่ำปลี',
    nameEn: 'Pickled Turnips & Cabbage',
    ingredients: ['กะหล่ำปลี (Cabbage)', 'หัวไชเท้า (Turnip)'],
    utensils: ['ห้องครัว (Kitchen)'],
    howToUnlock: 'มอบกะหล่ำปลี (Cabbage) ให้มาเรีย (Maria) หรือนายกเทศมนตรี',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'walnut-cake',
    nameTh: 'เค้กวอลนัต',
    nameEn: 'Walnut Cake',
    ingredients: ['วอลนัต (Walnut)', 'ไข่ไก่ (Egg)', 'นมวัว (Milk)'],
    utensils: ['ห้องครัว (Kitchen)', 'เตาอบ'],
    howToUnlock: 'มอบวอลนัต (Walnut) ให้คุณยายเอลเลน (Ellen)',
    effect: 'บันทึกในสมุดสูตรอาหาร',
    notes: 'ควรรีบปลดล็อกตั้งแต่ปีแรกก่อนคุณยายเอลเลนจะเกิดอีเวนต์ปีที่ 2!',
  },
  {
    slug: 'mushroom-salsa',
    nameTh: 'เห็ดซัลซ่า',
    nameEn: 'Mushroom Salsa',
    ingredients: ['เห็ดป่า (Mushroom)', 'มะเขือเทศ (Tomato)'],
    utensils: ['ห้องครัว (Kitchen)'],
    howToUnlock: 'มอบเห็ดป่า (Mushroom) ให้ภูติเก็บเกี่ยว (Harvest Sprites)',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'fried-char',
    nameTh: 'ปลาย่างเกลือ',
    nameEn: 'Fried Char / Grilled Fish',
    ingredients: ['ปลาตัวใหญ่ (Large Fish)', 'เกลือ'],
    utensils: ['ห้องครัว (Kitchen)', 'กระทะย่าง'],
    howToUnlock: 'มอบปลาให้ชาวประมง (Fisherman) ริมบึงบนภูเขา',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'strawberry-wine',
    nameTh: 'ไวน์สตรอว์เบอร์รี',
    nameEn: 'Strawberry Wine',
    ingredients: ['สตรอว์เบอร์รี (Strawberry)', 'ไวน์องุ่น (Wine)'],
    utensils: ['ห้องครัว (Kitchen)'],
    howToUnlock: 'มอบสตรอว์เบอร์รีให้ดยุค (Duke) เจ้าของบาร์ หรือคาเรน',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
  {
    slug: 'hot-spicy-wine',
    nameTh: 'ไวน์ร้อนเครื่องเทศ',
    nameEn: 'Hot Spicy Wine',
    ingredients: ['ไวน์องุ่น (Wine)', 'องุ่นป่า (Wild Grapes)'],
    utensils: ['ห้องครัว (Kitchen)'],
    howToUnlock: 'มอบองุ่นป่า (Wild Grapes) ให้ไค (Kai) ที่ไร่องุ่น',
    effect: 'บันทึกในสมุดสูตรอาหาร',
  },
];

export const HM64_COMMENTS: CommentSeed[] = [
  {
    targetType: CommentTargetType.GAME,
    targetKey: 'harvest-moon-64',
    authorName: 'พี่หมูฟาร์ม64',
    content:
      'ภาคนี้คือตำนานจริงๆ ครับ ใครเพิ่งเริ่มเล่นอย่าลืมไปรับลูกม้าฟรีจากดั๊กต้นฤดูใบไม้ผลิ แล้วก็ขุดกล่องดนตรีใต้ต้นไม้เอาไปให้ริคซ่อมนะ จีบสาวไวขึ้นเยอะ!',
    likesCount: 12,
    isPinned: true,
    replies: [
      {
        authorName: 'มือใหม่หัดปลูกผัก',
        content: 'ขอบคุณมากครับ เพิ่งรู้ว่ากล่องดนตรีขุดซ้ำวันถัดไปได้ด้วย!',
      },
    ],
  },
  {
    targetType: CommentTargetType.GAME,
    targetKey: 'harvest-moon-64',
    authorName: 'ทีมคาเรน',
    content:
      'ยืนยันอีกเสียงครับว่าทริคอุ้มหมาโชว์คาเรนใช้ได้จริง! แป๊บเดียวหัวใจชมพูเลย แต่อย่าลืมทำเควสต์กอบกู้ไร่องุ่นด้วยนะครับ',
    likesCount: 8,
  },
  {
    targetType: CommentTargetType.GUIDE,
    targetKey: 'romance',
    authorName: 'สายเก็บอัลบั้ม16รูป',
    content:
      'ถ้าจะเก็บ Party Picture ให้ทันปี 3 แนะนำให้ต่อเติมห้องครัวตั้งแต่ปีแรกแล้วขอแต่งงานก่อนฤดูใบไม้ร่วงปี 2 นะครับ จะได้มีลูกทันวันประเมินพอดี',
    likesCount: 6,
  },
];
