import { Calculator } from 'lucide-react';
import { getGameOverview, getItems } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { GameToolsExplorer } from '@/components/GameToolsExplorer';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameToolsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let overview;
  let itemsRes;
  try {
    [overview, itemsRes] = await Promise.all([
      getGameOverview(slug),
      getItems(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={
          err instanceof Error ? err.message : 'ไม่สามารถโหลดหน้าเครื่องมือคำนวณได้'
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
          <div className="w-12 h-12 rounded-2xl bg-[#e6f3d8] border-2 border-[#5c3d22] text-[#2f5414] flex items-center justify-center shrink-0">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              เครื่องมือคำนวณ & ผู้ช่วยฟาร์ม — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              วิเคราะห์กำไรพืชผักต่อวัน ประเมินเงื่อนไขฉากจบ และสำรองข้อมูล Checklist ส่วนตัว
            </p>
          </div>
        </div>

        <GameToolsExplorer
          gameSlug={overview.slug}
          gameTitle={overview.titleEn}
          items={itemsRes.data}
        />
      </div>
    </div>
  );
}
