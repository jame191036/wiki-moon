import { Map as MapIcon } from 'lucide-react';
import {
  getGameCalendar,
  getGameOverview,
  getLocations,
  getNpcs,
} from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { VillageMapExplorer } from '@/components/VillageMapExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameMapPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let overview;
  let locationsRes;
  let calendarRes;
  let npcsRes;
  try {
    [overview, locationsRes, calendarRes, npcsRes] = await Promise.all([
      getGameOverview(slug),
      getLocations(slug),
      getGameCalendar(slug),
      getNpcs(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={
          err instanceof Error ? err.message : 'ไม่สามารถโหลดแผนที่หมู่บ้านได้'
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6 flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#e6f3d8] border-2 border-[#5c3d22] text-[#2f5414] flex items-center justify-center shrink-0">
            <MapIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              แผนที่หมู่บ้านแบบ Interactive — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              คลิกดูจุดสำคัญทั่วหมู่บ้านฟลาวเวอร์บัด เช็กร้านที่เปิด-ปิดตามวันและฤดู จุดเก็บ Power Berry และจุดพบ 5 สาว
            </p>
          </div>
        </div>

        <VillageMapExplorer
          gameSlug={overview.slug}
          locations={locationsRes.data}
          shops={calendarRes.shops}
          npcs={npcsRes.data}
        />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="LOCATION"
          targetKey={`${overview.slug}-interactive-map`}
          title="พูดคุยเรื่องแผนที่และจุดลับในหมู่บ้าน"
        />
      </div>
    </div>
  );
}
