import { HeartHandshake } from 'lucide-react';
import { getGameOverview } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { AnimalsGuideExplorer } from '@/components/AnimalsGuideExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameAnimalsPage({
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
          err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลสัตว์เลี้ยงได้'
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
          <div className="w-12 h-12 rounded-2xl bg-[#fde7ee] border-2 border-[#5c3d22] text-[#9b2c4e] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              คู่มือสัตว์เลี้ยง ลูกวัว แกะ ไก่ ม้า & สุนัข — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              ครบระยะการเติบโต วันตั้งท้อง 21 วัน เกรดน้ำนม S/M/L/Gold การรับลูกม้าฟรี เครื่องคำนวณวันคลอด และวางแผนรายได้คอกสัตว์
            </p>
          </div>
        </div>

        <AnimalsGuideExplorer />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="GUIDE"
          targetKey={`${overview.slug}-animals-guide`}
          title="พูดคุยเทคนิคการเลี้ยงสัตว์ ปั้นหัวใจวัว ม้า และสุนัข"
        />
      </div>
    </div>
  );
}
