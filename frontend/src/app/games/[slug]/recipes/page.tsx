import { Utensils } from 'lucide-react';
import { getGameOverview, getRecipes } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { RecipesExplorer } from '@/components/RecipesExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameRecipesPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ slug }, { q }] = await Promise.all([params, searchParams]);

  let recipesRes;
  let overview;
  try {
    [recipesRes, overview] = await Promise.all([
      getRecipes(slug),
      getGameOverview(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={err instanceof Error ? err.message : 'ไม่สามารถโหลดตำราอาหารได้'}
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
          <div className="w-12 h-12 rounded-2xl bg-[#fde8d7] border-2 border-[#5c3d22] text-[#943d11] flex items-center justify-center shrink-0">
            <Utensils className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              ตำราอาหาร (Recipes) — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              รวมส่วนผสม วัตถุดิบ วัสดุอุปกรณ์ และวิธีเก็บสูตรอาหารจากชาวเมืองลงในห้องครัว
            </p>
          </div>
        </div>

        <RecipesExplorer
          gameSlug={overview.slug}
          recipes={recipesRes.data}
          initialQuery={q ?? ''}
        />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="RECIPE"
          targetKey="recipes-directory"
          title="พูดคุยและเพิ่มเติมสูตรอาหารลับ"
        />
      </div>
    </div>
  );
}
