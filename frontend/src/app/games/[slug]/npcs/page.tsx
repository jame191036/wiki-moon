import { Users } from 'lucide-react';
import { getGameOverview, getNpcs } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { NpcsExplorer } from '@/components/NpcsExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameNpcsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let npcsRes;
  let overview;
  try {
    [npcsRes, overview] = await Promise.all([
      getNpcs(slug),
      getGameOverview(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูล NPC ได้'}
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
          <div className="w-12 h-12 rounded-2xl bg-[#fde7ee] border-2 border-[#5c3d22] text-[#9b2c4e] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              ตาราง NPC & สาวๆ ที่จีบได้ — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              รวมวันเกิด ที่อยู่ ตารางเวลาประจำวัน คู่แข่งความรัก และของขวัญที่ชอบ/เกลียดของชาวเมือง
            </p>
          </div>
        </div>

        <NpcsExplorer gameSlug={overview.slug} npcs={npcsRes.data} />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="NPC"
          targetKey="npcs-directory"
          title="พูดคุยเรื่องการจีบสาวและการเพิ่มมิตรภาพชาวเมือง"
        />
      </div>
    </div>
  );
}
