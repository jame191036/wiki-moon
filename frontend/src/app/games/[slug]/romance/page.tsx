import { Heart } from 'lucide-react';
import { getGameOverview, getNpcs, getQuests } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { RomanceAlbumExplorer } from '@/components/RomanceAlbumExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

export default async function GameRomancePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let overview;
  let npcsRes;
  let questsRes;

  try {
    [overview, npcsRes, questsRes] = await Promise.all([
      getGameOverview(slug),
      getNpcs(slug),
      getQuests(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={
          err instanceof Error
            ? err.message
            : 'ไม่สามารถโหลดข้อมูลคู่มือจีบสาวและอัลบั้มรูปได้'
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
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              คู่มือจีบ 5 สาว ระบบหัวใจ & อัลบั้มรูป 16 ใบ — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              เทียบของขวัญฟรี 4 ฤดู เส้นทางคู่แข่ง ตัวจำลองแต้มหัวใจ 0–255 และระบบเช็กกันพลาดอัลบั้มรูปก่อนแต่งงาน
            </p>
          </div>
        </div>

        <RomanceAlbumExplorer
          gameSlug={overview.slug}
          npcs={npcsRes.data}
          photoQuests={questsRes.data.filter((q) => q.type === 'PHOTO_EVENT')}
        />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="NPC"
          targetKey="romance-16-photos"
          title="พูดคุยเรื่องจีบสาว 5 คน อีเวนต์คู่แข่ง และอัลบั้มรูป 16 ใบ"
        />
      </div>
    </div>
  );
}
