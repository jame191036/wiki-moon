import 'dotenv/config';
import { DataSource, In, Not } from 'typeorm';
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
import {
  AdminRole,
  AdminUser,
} from '../modules/auth/entities/admin-user.entity';
import { hashPassword } from '../modules/auth/utils/password.util';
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
  const adminRepo = dataSource.getRepository(AdminUser);

  // 0. Ensure default Admin User exists (does not overwrite existing password)
  const adminUsername = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'wikimoon1234';
  const existingAdmin = await adminRepo.findOne({
    where: { username: adminUsername },
  });
  if (!existingAdmin) {
    await adminRepo.save(
      adminRepo.create({
        username: adminUsername,
        displayName: 'Wiki Moon Admin',
        passwordHash: hashPassword(adminPassword),
        role: AdminRole.ADMIN,
        isActive: true,
      }),
    );
    console.log(`🔐 Seeded Default Admin User: ${adminUsername}`);
  } else {
    console.log(`🔐 Admin User already exists: ${adminUsername}`);
  }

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
      'คู่มือและบทสรุปเกม Harvest Moon 64 ภาษาไทยครบทุกหมวดหมู่ — ตั้งแต่เริ่มเกม การปลูกผัก การเลี้ยงสัตว์ ตำราอาหาร สถานที่เปิด-ปิด ตารางไอเทม NPC ของที่ชอบ ปฏิทิน 18 เทศกาล อัลบั้มรูปครบ 16 ใบ Power Berry ครบ 10+1 ลูก วิธีจีบสาว และเทคนิคลับ',
    accentColor: '#4e8d32',
    isPublished: true,
    metadata: {
      village: 'Flower Bud Village (หมู่บ้านฟลาวเวอร์บัด)',
      evaluationDate: 'วันที่ 1 ฤดูร้อน ปีที่ 3',
      totalPhotos: 16,
      totalPowerBerries: 11,
      totalFestivals: 18,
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

  // 2. Batch Upsert Guides (12 sections)
  const existingGuides = await guideRepo.find({ where: { gameId: game.id } });
  const guideMap = new Map(existingGuides.map((g) => [g.slug, g]));
  const guidesToSave = HM64_GUIDES.map((guideData) => {
    const existing = guideMap.get(guideData.slug);
    if (existing) {
      return Object.assign(existing, {
        ...guideData,
        linkedRoute: guideData.linkedRoute ?? null,
      });
    }
    return guideRepo.create({
      ...guideData,
      linkedRoute: guideData.linkedRoute ?? null,
      gameId: game.id,
    });
  });
  await guideRepo.save(guidesToSave);
  console.log(`📘 Seeded Guides: ${guidesToSave.length} หัวข้อ`);

  // 3. Batch Upsert Items
  const existingItems = await itemRepo.find({ where: { gameId: game.id } });
  const itemMap = new Map(existingItems.map((i) => [i.slug, i]));
  const itemsToSave = HM64_ITEMS.map((itemData) => {
    const existing = itemMap.get(itemData.slug);
    if (existing) {
      return Object.assign(existing, itemData);
    }
    return itemRepo.create({ ...itemData, gameId: game.id });
  });
  const savedItems = await itemRepo.save(itemsToSave);
  const itemBySlug = new Map(savedItems.map((i) => [i.slug, i]));
  console.log(`🎒 Seeded Items: ${savedItems.length} รายการ`);

  // 4. Batch Upsert NPCs & Gift Preferences
  const existingNpcs = await npcRepo.find({ where: { gameId: game.id } });
  const npcMap = new Map(existingNpcs.map((n) => [n.slug, n]));
  const npcsToSave = HM64_NPCS.map(({ preferences: _p, ...npcFields }) => {
    const existing = npcMap.get(npcFields.slug);
    if (existing) {
      return Object.assign(existing, npcFields);
    }
    return npcRepo.create({ ...npcFields, gameId: game.id });
  });
  const savedNpcs = await npcRepo.save(npcsToSave);
  const npcBySlug = new Map(savedNpcs.map((n) => [n.slug, n]));

  const npcIds = savedNpcs.map((n) => n.id);
  const existingPrefs =
    npcIds.length > 0
      ? await prefRepo.find({ where: { npcId: In(npcIds) } })
      : [];
  const prefMap = new Map(
    existingPrefs.map((p) => [`${p.npcId}:${p.itemId}`, p]),
  );

  const prefsToSave: NpcItemPreference[] = [];
  for (const npcData of HM64_NPCS) {
    const npc = npcBySlug.get(npcData.slug);
    if (!npc) continue;
    for (const prefData of npcData.preferences) {
      const targetItem = itemBySlug.get(prefData.itemSlug);
      if (!targetItem) continue;
      const key = `${npc.id}:${targetItem.id}`;
      const existing = prefMap.get(key);
      if (existing) {
        existing.level = prefData.level;
        existing.note = prefData.note ?? null;
        prefsToSave.push(existing);
      } else {
        prefsToSave.push(
          prefRepo.create({
            npcId: npc.id,
            itemId: targetItem.id,
            level: prefData.level,
            note: prefData.note ?? null,
          }),
        );
      }
    }
  }
  await prefRepo.save(prefsToSave);
  console.log(
    `👥 Seeded NPCs: ${savedNpcs.length} ตัวละคร (${prefsToSave.length} ความสัมพันธ์ของขวัญ)`,
  );

  // 5. Batch Upsert Quests & Events + Clean up obsolete/renamed seed slugs
  const validQuestSlugs = HM64_QUESTS.map((q) => q.slug);
  await questRepo.delete({
    gameId: game.id,
    slug: Not(In(validQuestSlugs)),
  });

  const existingQuests = await questRepo.find({ where: { gameId: game.id } });
  const questMap = new Map(existingQuests.map((q) => [q.slug, q]));
  const questsToSave = HM64_QUESTS.map((questData) => {
    const { relatedNpcSlug, relatedItemSlug, ...questFields } = questData;
    const relatedNpcId = relatedNpcSlug
      ? (npcBySlug.get(relatedNpcSlug)?.id ?? null)
      : null;
    const relatedItemId = relatedItemSlug
      ? (itemBySlug.get(relatedItemSlug)?.id ?? null)
      : null;
    const existing = questMap.get(questFields.slug);
    if (existing) {
      return Object.assign(existing, {
        ...questFields,
        metadata: questFields.metadata ?? {},
        relatedNpcId,
        relatedItemId,
      });
    }
    return questRepo.create({
      ...questFields,
      metadata: questFields.metadata ?? {},
      gameId: game.id,
      relatedNpcId,
      relatedItemId,
    });
  });
  await questRepo.save(questsToSave);
  console.log(
    `🏆 Seeded Quests, Festivals, Photos & Power Berries: ${questsToSave.length} รายการ`,
  );

  // 6. Batch Upsert Locations
  const existingLocations = await locationRepo.find({
    where: { gameId: game.id },
  });
  const locMap = new Map(existingLocations.map((l) => [l.slug, l]));
  const locsToSave = HM64_LOCATIONS.map((locData) => {
    const existing = locMap.get(locData.slug);
    if (existing) {
      return Object.assign(existing, locData);
    }
    return locationRepo.create({ ...locData, gameId: game.id });
  });
  await locationRepo.save(locsToSave);
  console.log(`🗺️  Seeded Locations: ${locsToSave.length} สถานที่`);

  // 7. Batch Upsert Recipes + Clean up old unnumbered slugs
  const validRecipeSlugs = HM64_RECIPES.map((r) => r.slug);
  await recipeRepo.delete({
    gameId: game.id,
    slug: Not(In(validRecipeSlugs)),
  });

  const existingRecipes = await recipeRepo.find({ where: { gameId: game.id } });
  const recMap = new Map(existingRecipes.map((r) => [r.slug, r]));
  const recsToSave = HM64_RECIPES.map((recData) => {
    const existing = recMap.get(recData.slug);
    if (existing) {
      return Object.assign(existing, {
        ...recData,
        notes: recData.notes ?? null,
      });
    }
    return recipeRepo.create({
      ...recData,
      notes: recData.notes ?? null,
      gameId: game.id,
    });
  });
  await recipeRepo.save(recsToSave);
  console.log(`🍲 Seeded Recipes: ${recsToSave.length} สูตรอาหาร`);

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
