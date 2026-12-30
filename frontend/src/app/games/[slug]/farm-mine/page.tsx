import { Pickaxe } from 'lucide-react';
import { getGameOverview } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { FarmMineExplorer } from '@/components/FarmMineExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameFarmMinePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let overview;
  try {
    overview = await getGameOverview(slug);
  } catch (err) {
    return (
      <ApiErrorState
        message={
          err instanceof Error
            ? err.message
            : 'ไม่สามารถโหลดข้อมูลต่อเติมบ้านและเหมืองฤดูหนาวได้'
        }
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
            <Pickaxe className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              ต่อเติมบ้าน 6 ส่วน & เหมืองฤดูหนาว — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              เครื่องคำนวณท่อนไม้ (Lumber) & งบ Gold ครบทั้ง 6 ส่วน พร้อมตารางแร่เหมืองฤดูหนาว 8 รายการและคอมโบบ่อน้ำพุร้อน
            </p>
          </div>
        </div>

        <FarmMineExplorer gameSlug={overview.slug} />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="GUIDE"
          targetKey="farm-upgrades-winter-mine"
          title="พูดคุยเรื่องต่อเติมบ้าน เรือนกระจก และขุดเหมืองฤดูหนาว"
        />
      </div>
    </div>
  );
}
