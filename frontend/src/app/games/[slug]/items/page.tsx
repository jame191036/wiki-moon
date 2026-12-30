import { Package } from 'lucide-react';
import { getGameOverview, getItems } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { ItemsExplorer } from '@/components/ItemsExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';
import type { ItemCategory } from '@/types/wiki';

export const dynamic = 'force-dynamic';

const VALID_CATEGORIES = new Set<ItemCategory>([
  'CROP',
  'SEED',
  'ANIMAL_PRODUCT',
  'TOOL',
  'UPGRADE',
  'FORAGE',
  'FISH',
  'DISH',
  'GIFT',
  'SPECIAL',
]);

export default async function GameItemsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const [{ slug }, { q, cat }] = await Promise.all([params, searchParams]);
  const initialCategory: ItemCategory | 'ALL' =
    cat && VALID_CATEGORIES.has(cat as ItemCategory)
      ? (cat as ItemCategory)
      : 'ALL';

  let itemsRes;
  let overview;
  try {
    [itemsRes, overview] = await Promise.all([
      getItems(slug),
      getGameOverview(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={err instanceof Error ? err.message : 'ไม่สามารถโหลดตารางไอเทมได้'}
      />
    );
  }

  return (
    <div>
      <GameSubNav
        gameSlug={overview.slug}
        gameTitle={overview.titleEn}
        counts={overview.counts}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6 flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#fef2cf] border-2 border-[#5c3d22] text-[#8f4f05] flex items-center justify-center shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              ตารางไอเทม & พืชผัก — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              รวมข้อมูลพืชผัก ผลผลิตสัตว์ ของป่า ปลา อุปกรณ์ และไอเทมพิเศษ พร้อมราคาซื้อ-ขายและ NPC ที่ชอบ
            </p>
          </div>
        </div>

        <ItemsExplorer
          gameSlug={overview.slug}
          items={itemsRes.data}
          initialQuery={q ?? ''}
          initialCategory={initialCategory}
        />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="ITEM"
          targetKey="items-directory"
          title="พูดคุยเรื่องไอเทม การปลูกผัก และการทำเงิน"
        />
      </div>
    </div>
  );
}
