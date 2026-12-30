import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  List,
} from 'lucide-react';
import { getGameOverview, getGuideDetail } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';
import { GuideCategoryIcon } from '@/components/WikiIcons';

export const dynamic = 'force-dynamic';

const ROUTE_CTA_LABELS: Record<string, string> = {
  calendar: 'เปิดปฏิทิน 4 ฤดู & วันหยุดร้านค้า',
  items: 'เปิดตารางไอเทมและพืชผักทั้งหมด',
  npcs: 'เปิดตาราง NPC วันเกิด และของที่ชอบ',
  quests: 'เปิดตารางเควสต์ เทศกาล และ Checklist Power Berry',
  locations: 'เปิดตารางสถานที่และเวลาเปิด-ปิดร้าน',
  recipes: 'เปิดตารางตำราอาหารทั้งหมด',
  animals: 'เปิดคู่มือสัตว์เลี้ยง ลูกวัว ม้า & เครื่องคำนวณ',
  map: 'เปิดแผนที่หมู่บ้านฟลาวเวอร์บัด (Interactive)',
  romance: 'เปิดคู่มือจีบ 5 สาว & อัลบั้มรูป 16 ใบ',
  'farm-mine': 'เปิดคู่มือต่อเติมบ้าน 6 ส่วน & เหมืองฤดูหนาว',
  fishing: 'เปิดคู่มือตกปลา & ตารางปลาทั้งหมด',
  tools: 'เปิดเครื่องมือคำนวณ & Checklist',
};

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string; guideSlug: string }>;
}) {
  const { slug, guideSlug } = await params;

  let data;
  let overview;
  try {
    [data, overview] = await Promise.all([
      getGuideDetail(slug, guideSlug),
      getGameOverview(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={err instanceof Error ? err.message : 'ไม่พบบทสรุปที่ต้องการ'}
      />
    );
  }

  const { game, guide, toc, previous, next } = data;

  return (
    <div>
      <GameSubNav
        gameSlug={game.slug}
        gameTitle={game.titleEn}
        counts={overview.counts}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Sidebar TOC */}
          <aside className="lg:col-span-3 lg:sticky lg:top-32 almanac-card overflow-hidden">
            <div className="bg-[#7b4f2b] px-4 py-3 border-b-2 border-[#4c2e16] flex items-center gap-2 text-[#fff8eb] font-bold text-sm">
              <List className="w-4 h-4 text-[#f5c451]" />
              <span>สารบัญบทสรุป ({toc.length})</span>
            </div>
            <nav className="p-2 space-y-1 max-h-[65vh] overflow-y-auto bg-[#fffaf0]">
              {toc.map((item, idx) => {
                const active = item.slug === guide.slug;
                return (
                  <Link
                    key={item.id}
                    href={`/games/${game.slug}/guides/${item.slug}`}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors ${
                      active
                        ? 'bg-[#4e8d32] text-white font-bold border border-[#2f5414]'
                        : 'text-[#5c3d22] hover:bg-[#efe2ca] hover:text-[#3b2614] font-medium'
                    }`}
                  >
                    <GuideCategoryIcon
                      category={item.category}
                      className={`w-3.5 h-3.5 shrink-0 ${
                        active ? 'text-[#f5c451]' : 'text-[#8b6b49]'
                      }`}
                    />
                    <span className="truncate">
                      {String(idx + 1).padStart(2, '0')}. {item.title}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Book Page */}
          <article className="lg:col-span-9 min-w-0">
            <div className="almanac-card-deep p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#765638] mb-3">
                <Link
                  href={`/games/${game.slug}`}
                  className="hover:text-[#4e8d32] hover:underline font-semibold"
                >
                  {game.titleEn}
                </Link>
                <span>/</span>
                <span className="text-[#4e8d32] font-bold">
                  บทที่ {guide.sortOrder}: {guide.title}
                </span>
              </div>

              <div className="flex items-start gap-3.5 pb-6 mb-6 border-b-2 border-dashed border-[#d7be98]">
                <div className="w-12 h-12 rounded-2xl bg-[#efe2ca] border-2 border-[#5c3d22] text-[#4e8d32] flex items-center justify-center shrink-0">
                  <GuideCategoryIcon category={guide.category} className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
                    {guide.title}
                  </h1>
                  <p className="text-sm text-[#765638] mt-1">{guide.summary}</p>
                </div>
              </div>

              <MarkdownRenderer content={guide.content} />

              {guide.linkedRoute && (
                <div className="mt-8 p-4 rounded-2xl bg-[#e6f3d8] border-2 border-[#4e8d32] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#2f5414]">
                      อยากค้นหาข้อมูลแบบละเอียดในตารางใช่ไหม?
                    </div>
                    <div className="text-xs text-[#3f6b21] mt-0.5">
                      สามารถกรองตามฤดู หมวดหมู่ และค้นหาชื่อไทย/อังกฤษได้ทันที
                    </div>
                  </div>
                  <Link
                    href={`/games/${game.slug}/${guide.linkedRoute}`}
                    className="almanac-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>
                      {ROUTE_CTA_LABELS[guide.linkedRoute] ?? 'เปิดตารางข้อมูล'}
                    </span>
                  </Link>
                </div>
              )}

              {/* Prev / Next Navigation */}
              <div className="mt-8 pt-6 border-t-2 border-dashed border-[#d7be98] grid grid-cols-1 sm:grid-cols-2 gap-3">
                {previous ? (
                  <Link
                    href={`/games/${game.slug}/guides/${previous.slug}`}
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-[#f5ecdc] border-2 border-[#cfb289] hover:border-[#5c3d22] hover:bg-[#fef4d8] transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#4e8d32] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#765638]">หัวข้อก่อนหน้า</div>
                      <div className="font-bold text-sm text-[#3b2614] truncate">
                        {previous.title}
                      </div>
                    </div>
                  </Link>
                ) : (
                  <div />
                )}

                {next && (
                  <Link
                    href={`/games/${game.slug}/guides/${next.slug}`}
                    className="flex items-center justify-end gap-3 p-3.5 rounded-xl bg-[#f5ecdc] border-2 border-[#cfb289] hover:border-[#5c3d22] hover:bg-[#fef4d8] transition-colors text-right"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#765638]">หัวข้อถัดไป</div>
                      <div className="font-bold text-sm text-[#3b2614] truncate">
                        {next.title}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#4e8d32] shrink-0" />
                  </Link>
                )}
              </div>
            </div>

            <CommentSection
              gameId={game.id}
              gameSlug={game.slug}
              targetType="GUIDE"
              targetKey={guide.slug}
              title={`ความคิดเห็นสำหรับหัวข้อ "${guide.title}"`}
            />
          </article>
        </div>
      </div>
    </div>
  );
}
