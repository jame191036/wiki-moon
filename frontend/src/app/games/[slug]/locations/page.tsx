import Link from 'next/link';
import { Map, MapPin } from 'lucide-react';
import { getGameOverview, getLocations } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { LocationsExplorer } from '@/components/LocationsExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameLocationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ slug }, { q }] = await Promise.all([params, searchParams]);

  let locRes;
  let overview;
  try {
    [locRes, overview] = await Promise.all([
      getLocations(slug),
      getGameOverview(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลสถานที่ได้'}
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
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#e6f3d8] border-2 border-[#5c3d22] text-[#2f5414] flex items-center justify-center shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
                แนะนำสถานที่ต่างๆ & เวลาเปิด-ปิดร้าน — {overview.titleEn}
              </h1>
              <p className="text-sm text-[#765638] mt-1">
                เช็กเวลาเปิดทำการ วันปิดทำการ เจ้าของร้าน และบริการของทุกสถานที่ในหมู่บ้าน
              </p>
            </div>
          </div>

          {overview.slug === 'harvest-moon-64' && (
            <Link
              href={`/games/${overview.slug}/map`}
              className="almanac-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold shrink-0 self-start sm:self-auto"
            >
              <Map className="w-4 h-4" />
              <span>เปิดแผนที่หมู่บ้าน Interactive</span>
            </Link>
          )}
        </div>

        <LocationsExplorer locations={locRes.data} initialQuery={q ?? ''} />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="LOCATION"
          targetKey="locations-directory"
          title="พูดคุยเรื่องสถานที่และร้านค้าในหมู่บ้าน"
        />
      </div>
    </div>
  );
}
