import { Fish } from 'lucide-react';
import { getGameOverview, getItems, getQuests } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { FishingExplorer } from '@/components/FishingExplorer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';

export const dynamic = 'force-dynamic';

const FISHING_KEYWORDS = [
  'ปลา',
  'ตกปลา',
  'กัปปะ',
  'fish',
  'kappa',
  'fishing',
  'king fish',
  'pond',
];

export default async function GameFishingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let overview;
  let itemsRes;
  let questsRes;
  try {
    [overview, itemsRes, questsRes] = await Promise.all([
      getGameOverview(slug),
      getItems(slug),
      getQuests(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={
          err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลการตกปลาได้'
        }
      />
    );
  }

  const fishItems = itemsRes.data.filter((item) => item.category === 'FISH');
  const fishingQuests = questsRes.data.filter((q) => {
    const haystack =
      `${q.titleTh} ${q.titleEn} ${q.description} ${q.conditions} ${q.reward}`.toLowerCase();
    return FISHING_KEYWORDS.some((kw) => haystack.includes(kw));
  });

  return (
    <div>
      <GameSubNav
        gameSlug={overview.slug}
        gameTitle={overview.titleEn}
        counts={overview.counts}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6 flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#e3f1fa] border-2 border-[#5c3d22] text-[#1d5478] flex items-center justify-center shrink-0">
            <Fish className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              คู่มือตกปลา & ปลาทั้งหมด — {overview.titleEn}
            </h1>
            <p className="text-sm text-[#765638] mt-1">
              รวมจุดตกปลา เวลาที่เจอ วิธีรับเบ็ด เงื่อนไขปลาในตำนาน กัปปะ และสมุดติ๊กสะสมปลาส่วนตัว
            </p>
          </div>
        </div>

        <FishingExplorer
          gameSlug={overview.slug}
          gameTitle={overview.titleEn}
          fishItems={fishItems}
          fishingQuests={fishingQuests}
        />

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="ITEM"
          targetKey={`${overview.slug}-fishing`}
          title="พูดคุยแลกเปลี่ยนจุดตกปลาและเทคนิคล่าปลาในตำนาน"
        />
      </div>
    </div>
  );
}
