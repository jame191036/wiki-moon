import 'dotenv/config';
import { DataSource } from 'typeorm';
import { ALL_ENTITIES } from '../config/database.config';
import { Game } from '../modules/games/entities/game.entity';
import { Guide } from '../modules/guides/entities/guide.entity';
import { Item } from '../modules/items/entities/item.entity';
import { Npc } from '../modules/npcs/entities/npc.entity';
import { NpcItemPreference } from '../modules/npcs/entities/npc-item-preference.entity';
import { Quest } from '../modules/quests/entities/quest.entity';
import { Location } from '../modules/locations/entities/location.entity';
import { Recipe } from '../modules/recipes/entities/recipe.entity';
import { Comment } from '../modules/comments/entities/comment.entity';
import { HM64_GUIDES } from './seeds/hm64/guides.data';
import { HM64_ITEMS } from './seeds/hm64/items.data';
import { HM64_NPCS } from './seeds/hm64/npcs.data';
import {
  HM64_COMMENTS,
  HM64_LOCATIONS,
  HM64_QUESTS,
  HM64_RECIPES,
} from './seeds/hm64/quests-locations-recipes.data';

async function runSeed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error(
      '❌ ไม่พบ DATABASE_URL ในไฟล์ backend/.env — กรุณาคัดลอก .env.example เป็น .env และใส่ Connection String ของ Supabase ก่อนครับ',
    );
    process.exit(1);
  }

  const useSsl =
    process.env.DATABASE_SSL === 'true' || databaseUrl.includes('supabase');

  const dataSource = new DataSource({
    type: 'postgres',
    url: databaseUrl,
    entities: ALL_ENTITIES,
    synchronize: true,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  });

  await dataSource.initialize();
  console.log('✅ เชื่อมต่อ PostgreSQL / Supabase สำเร็จแล้ว');

  const gameRepo = dataSource.getRepository(Game);
  const guideRepo = dataSource.getRepository(Guide);
  const itemRepo = dataSource.getRepository(Item);
  const npcRepo = dataSource.getRepository(Npc);
  const prefRepo = dataSource.getRepository(NpcItemPreference);
  const questRepo = dataSource.getRepository(Quest);
  const locationRepo = dataSource.getRepository(Location);
  const recipeRepo = dataSource.getRepository(Recipe);
  const commentRepo = dataSource.getRepository(Comment);

  // 1. Upsert Harvest Moon 64 Game
  let game = await gameRepo.findOne({ where: { slug: 'harvest-moon-64' } });
  const gameData = {
    slug: 'harvest-moon-64',
    titleEn: 'Harvest Moon 64',
    titleTh: 'ฮาร์เวสต์มูน 64 (หมู่บ้านฟลาวเวอร์บัด)',
    platform: 'Nintendo 64',
    releaseYear: 1999,
    genre: 'Farming Simulation / RPG',
    description:
      'คู่มือและบทสรุปเกม Harvest Moon 64 ภาษาไทยครบทุกหมวดหมู่ — ตั้งแต่เริ่มเกม การปลูกผัก การเลี้ยงสัตว์ ตำราอาหาร สถานที่เปิด-ปิด ตารางไอเทม NPC ของที่ชอบ เควสต์ อีเวนต์ เทศกาล วิธีจีบสาว และเทคนิคลับ',
    accentColor: '#2f855a',
    isPublished: true,
    metadata: {
      village: 'Flower Bud Village (หมู่บ้านฟลาวเวอร์บัด)',
      evaluationDate: 'วันที่ 1 ฤดูร้อน ปีที่ 3',
      totalPhotos: 16,
      totalPowerBerries: 11,
      totalRecipes: 35,
    },
  };

  if (game) {
    Object.assign(game, gameData);
    game = await gameRepo.save(game);
  } else {
    game = await gameRepo.save(gameRepo.create(gameData));
  }
  console.log(`🌾 Seeded Game: ${game.titleEn}`);

  // 2. Upsert Guides (12 sections)
  for (const guideData of HM64_GUIDES) {
    let existing = await guideRepo.findOne({
      where: { gameId: game.id, slug: guideData.slug },
    });
    if (existing) {
      Object.assign(existing, {
        ...guideData,
        linkedRoute: guideData.linkedRoute ?? null,
      });
      await guideRepo.save(existing);
    } else {
      await guideRepo.save(
        guideRepo.create({
          ...guideData,
          linkedRoute: guideData.linkedRoute ?? null,
          gameId: game.id,
        }),
      );
    }
  }
  console.log(`📘 Seeded Guides: ${HM64_GUIDES.length} หัวข้อ`);

  // 3. Upsert Items
  const itemBySlug = new Map<string, Item>();
  for (const itemData of HM64_ITEMS) {
    let item = await itemRepo.findOne({
      where: { gameId: game.id, slug: itemData.slug },
    });
    if (item) {
      Object.assign(item, itemData);
      item = await itemRepo.save(item);
    } else {
      item = await itemRepo.save(
        itemRepo.create({
          ...itemData,
          gameId: game.id,
        }),
      );
    }
    itemBySlug.set(item.slug, item);
  }
  console.log(`🎒 Seeded Items: ${HM64_ITEMS.length} รายการ`);

  // 4. Upsert NPCs & Gift Preferences
  const npcBySlug = new Map<string, Npc>();
  let prefCount = 0;
  for (const npcData of HM64_NPCS) {
    const { preferences, ...npcFields } = npcData;
    let npc = await npcRepo.findOne({
      where: { gameId: game.id, slug: npcFields.slug },
    });
    if (npc) {
      Object.assign(npc, npcFields);
      npc = await npcRepo.save(npc);
    } else {
      npc = await npcRepo.save(
        npcRepo.create({
          ...npcFields,
          gameId: game.id,
        }),
      );
    }
    npcBySlug.set(npc.slug, npc);

    for (const prefData of preferences) {
      const targetItem = itemBySlug.get(prefData.itemSlug);
      if (!targetItem) continue;

      let pref = await prefRepo.findOne({
        where: { npcId: npc.id, itemId: targetItem.id },
      });
      if (pref) {
        pref.level = prefData.level;
        pref.note = prefData.note ?? null;
        await prefRepo.save(pref);
      } else {
        await prefRepo.save(
          prefRepo.create({
            npcId: npc.id,
            itemId: targetItem.id,
            level: prefData.level,
            note: prefData.note ?? null,
          }),
        );
      }
      prefCount += 1;
    }
  }
  console.log(
    `👥 Seeded NPCs: ${HM64_NPCS.length} ตัวละคร (${prefCount} ความสัมพันธ์ของขวัญ)`,
  );

  // 5. Upsert Quests & Events
  for (const questData of HM64_QUESTS) {
    const { relatedNpcSlug, relatedItemSlug, ...questFields } = questData;
    const relatedNpcId = relatedNpcSlug
      ? (npcBySlug.get(relatedNpcSlug)?.id ?? null)
      : null;
    const relatedItemId = relatedItemSlug
      ? (itemBySlug.get(relatedItemSlug)?.id ?? null)
      : null;

    let quest = await questRepo.findOne({
      where: { gameId: game.id, slug: questFields.slug },
    });
    if (quest) {
      Object.assign(quest, {
        ...questFields,
        relatedNpcId,
        relatedItemId,
      });
      await questRepo.save(quest);
    } else {
      await questRepo.save(
        questRepo.create({
          ...questFields,
          gameId: game.id,
          relatedNpcId,
          relatedItemId,
        }),
      );
    }
  }
  console.log(`🏆 Seeded Quests & Events: ${HM64_QUESTS.length} รายการ`);

  // 6. Upsert Locations
  for (const locData of HM64_LOCATIONS) {
    let loc = await locationRepo.findOne({
      where: { gameId: game.id, slug: locData.slug },
    });
    if (loc) {
      Object.assign(loc, locData);
      await locationRepo.save(loc);
    } else {
      await locationRepo.save(
        locationRepo.create({
          ...locData,
          gameId: game.id,
        }),
      );
    }
  }
  console.log(`🗺️  Seeded Locations: ${HM64_LOCATIONS.length} สถานที่`);

  // 7. Upsert Recipes
  for (const recData of HM64_RECIPES) {
    let rec = await recipeRepo.findOne({
      where: { gameId: game.id, slug: recData.slug },
    });
    if (rec) {
      Object.assign(rec, { ...recData, notes: recData.notes ?? null });
      await recipeRepo.save(rec);
    } else {
      await recipeRepo.save(
        recipeRepo.create({
          ...recData,
          notes: recData.notes ?? null,
          gameId: game.id,
        }),
      );
    }
  }
  console.log(`🍲 Seeded Recipes: ${HM64_RECIPES.length} สูตรอาหาร`);

  // 8. Seed initial sample comments (only if none exist yet for this game)
  const existingCommentsCount = await commentRepo.count({
    where: { gameId: game.id },
  });
  if (existingCommentsCount === 0) {
    for (const c of HM64_COMMENTS) {
      const parent = await commentRepo.save(
        commentRepo.create({
          gameId: game.id,
          targetType: c.targetType,
          targetKey: c.targetKey,
          authorName: c.authorName,
          content: c.content,
          likesCount: c.likesCount,
          isPinned: c.isPinned ?? false,
        }),
      );
      if (c.replies) {
        for (const reply of c.replies) {
          await commentRepo.save(
            commentRepo.create({
              gameId: game.id,
              targetType: c.targetType,
              targetKey: c.targetKey,
              authorName: reply.authorName,
              content: reply.content,
              parentId: parent.id,
            }),
          );
        }
      }
    }
    console.log(`💬 Seeded Sample Comments: ${HM64_COMMENTS.length} กระทู้`);
  }

  await dataSource.destroy();
  console.log('🎉 Seed ข้อมูล Harvest Moon 64 เสร็จสมบูรณ์!');
}

runSeed().catch((err) => {
  console.error('❌ เกิดข้อผิดพลาดขณะ Seed ข้อมูล:', err);
  process.exit(1);
});
