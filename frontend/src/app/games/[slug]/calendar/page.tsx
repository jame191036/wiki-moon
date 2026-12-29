import { Calendar } from 'lucide-react';
import { getGameCalendar, getGameOverview } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { CalendarExplorer } from '@/components/CalendarExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameCalendarPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let calendar;
  let overview;
  try {
    [calendar, overview] = await Promise.all([
      getGameCalendar(slug),
      getGameOverview(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={err instanceof Error ? err.message : 'ไม่สามารถโหลดปฏิทินได้'}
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

      <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#fef2cf] border-2 border-[#5c3d22] text-[#8f4f05] flex items-center justify-center shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              ปฏิทิน 4 ฤดู & วันหยุดร้านค้า — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              รวมวันเกิด NPC พร้อมของขวัญที่ควรเตรียม เทศกาลประจำปี และวันเปิด-ปิดร้านค้าครบทั้ง 30 วันต่อฤดู
            </p>
          </div>
        </div>

        <CalendarExplorer gameSlug={overview.slug} calendar={calendar} />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="QUEST"
          targetKey="calendar-4-seasons"
          title="พูดคุยเรื่องปฏิทิน วันเกิดชาวเมือง และเทศกาล"
        />
      </div>
    </div>
  );
}
