import Link from 'next/link';
import {
  ArrowLeft,
  Cake,
  Clock,
  Gift,
  Heart,
  Home,
  MapPin,
  Swords,
} from 'lucide-react';
import { getGameOverview, getNpcDetail } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';
import { NpcEmblemIcon, PreferenceIcon } from '@/components/WikiIcons';
import {
  formatThaiSeason,
  NPC_ROLE_LABELS,
  PREFERENCE_LABELS,
  SEASON_LABELS,
} from '@/lib/labels';
import type { PreferenceLevel } from '@/types/wiki';

export const dynamic = 'force-dynamic';

const PREF_ORDER: PreferenceLevel[] = [
  'LOVE',
  'LIKE',
  'NEUTRAL',
  'DISLIKE',
  'HATE',
];

export default async function NpcDetailPage({
  params,
}: {
  params: Promise<{ slug: string; npcSlug: string }>;
}) {
  const { slug, npcSlug } = await params;

  let detail;
  let overview;
  try {
    [detail, overview] = await Promise.all([
      getNpcDetail(slug, npcSlug),
      getGameOverview(slug),
    ]);
  } catch (err) {
    return (
      <ApiErrorState
        message={err instanceof Error ? err.message : 'ไม่พบข้อมูล NPC ที่ต้องการ'}
      />
    );
  }

  const { npc } = detail;
  const roleInfo = NPC_ROLE_LABELS[npc.role];
  const prefs = npc.preferences ?? [];

  return (
    <div>
      <GameSubNav
        gameSlug={overview.slug}
        gameTitle={overview.titleEn}
        counts={overview.counts}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          href={`/games/${overview.slug}/npcs`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4e8d32] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับไปหน้ารายชื่อ NPC ทั้งหมด</span>
        </Link>

        {/* Profile Almanac Card */}
        <div className="almanac-card-deep p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#fde7ee] via-[#fef4d8] to-[#e6f3d8] border-2 border-[#5c3d22] text-[#7b4f2b] flex items-center justify-center shrink-0 overflow-hidden">
              {npc.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={npc.imageUrl}
                  alt={npc.nameTh}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <NpcEmblemIcon slug={npc.slug} role={npc.role} className="w-8 h-8" />
              )}
            </div>
            <div>
              <span
                className={`inline-block text-xs font-bold px-3 py-0.5 rounded-full border mb-1.5 ${roleInfo.badge}`}
              >
                {roleInfo.label}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
                {npc.nameTh}{' '}
                <span className="text-lg sm:text-xl font-medium text-[#765638]">
                  ({npc.nameEn})
                </span>
              </h1>
            </div>
          </div>

          <p className="text-[#4a311b] leading-relaxed">{npc.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl bg-[#f5ecdc] border-2 border-[#d5bc96] p-3.5">
              <div className="text-xs text-[#765638] font-bold flex items-center gap-1.5">
                <Cake className="w-3.5 h-3.5 text-[#8f4f05]" /> วันเกิด
              </div>
              <div className="font-bold text-sm text-[#3b2614] mt-1">
                {npc.birthdaySeason && npc.birthdayDay
                  ? `วันที่ ${npc.birthdayDay} ${formatThaiSeason(npc.birthdaySeason)} (${SEASON_LABELS[npc.birthdaySeason].en} ${npc.birthdayDay})`
                  : 'ไม่ระบุวันเกิด'}
              </div>
            </div>

            <div className="rounded-xl bg-[#f5ecdc] border-2 border-[#d5bc96] p-3.5">
              <div className="text-xs text-[#765638] font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#4e8d32]" /> ที่อยู่ / พบบ่อย
              </div>
              <div className="font-bold text-sm text-[#3b2614] mt-1">
                {npc.location}
              </div>
            </div>

            {npc.family && (
              <div className="rounded-xl bg-[#f5ecdc] border-2 border-[#d5bc96] p-3.5">
                <div className="text-xs text-[#765638] font-bold flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5 text-[#7b4f2b]" /> ครอบครัว
                </div>
                <div className="font-bold text-sm text-[#3b2614] mt-1">
                  {npc.family}
                </div>
              </div>
            )}

            {npc.rivalName && (
              <div className="rounded-xl bg-[#fde7ee] border-2 border-[#e39ab2] p-3.5">
                <div className="text-xs text-[#9b2c4e] font-bold flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5" /> คู่แข่งความรัก (Rival)
                </div>
                <div className="font-bold text-sm text-[#6b1a34] mt-1">
                  {npc.rivalName}
                </div>
              </div>
            )}
          </div>

          {npc.heartEventsSummary && (
            <div className="rounded-2xl bg-[#fde7ee]/70 border-2 border-[#e39ab2] p-4">
              <div className="font-bold text-sm text-[#9b2c4e] flex items-center gap-1.5 mb-2">
                <Heart className="w-4 h-4 fill-[#c94a6a] text-[#9b2c4e]" />
                <span>สรุปอีเวนต์หัวใจ & ข้อควรรู้สำคัญ</span>
              </div>
              <p className="text-sm text-[#6b1a34] whitespace-pre-line leading-relaxed">
                {npc.heartEventsSummary}
              </p>
            </div>
          )}
        </div>

        {/* Gift Preferences */}
        <div className="almanac-card p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[#3b2614] flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#8f4f05]" />
            <span>ตารางของขวัญที่ชอบ / ไม่ชอบ (Gift Preferences)</span>
          </h2>

          {prefs.length === 0 ? (
            <p className="text-sm text-[#765638]">ยังไม่มีข้อมูลของขวัญสำหรับตัวละครนี้</p>
          ) : (
            <div className="space-y-4">
              {PREF_ORDER.map((level) => {
                const matched = prefs.filter((p) => p.level === level);
                if (matched.length === 0) return null;
                const info = PREFERENCE_LABELS[level];

                return (
                  <div
                    key={level}
                    className="rounded-xl border-2 border-[#d8c19e] bg-white p-4"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${info.badge}`}
                      >
                        <PreferenceIcon level={level} className="w-3.5 h-3.5" />
                        <span>
                          {info.label} ({level})
                        </span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {matched.map((pref) => (
                        <div
                          key={pref.id}
                          className="rounded-xl bg-[#f5ecdc] border border-[#d5bc96] px-3.5 py-2.5"
                        >
                          <div className="font-bold text-sm text-[#3b2614]">
                            {pref.item?.nameTh}{' '}
                            <span className="text-xs font-normal text-[#765638]">
                              ({pref.item?.nameEn})
                            </span>
                          </div>
                          {pref.note && (
                            <div className="text-xs text-[#6b4c30] mt-0.5">
                              {pref.note}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Schedule */}
        {npc.schedule && npc.schedule.length > 0 && (
          <div className="almanac-card overflow-hidden">
            <div className="px-6 py-3.5 bg-[#7b4f2b] border-b-2 border-[#4c2e16] flex items-center gap-2 text-[#fff8eb] font-bold">
              <Clock className="w-4 h-4 text-[#f5c451]" />
              <span>ตารางเวลาประจำวัน (Daily Schedule)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#efe2ca] border-b-2 border-[#cfb289] text-[#3b2614]">
                    <th className="py-3 px-4 font-bold">เวลา</th>
                    <th className="py-3 px-4 font-bold">วัน / ฤดูกาล</th>
                    <th className="py-3 px-4 font-bold">สภาพอากาศ</th>
                    <th className="py-3 px-4 font-bold">สถานที่ที่พบ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3d2b6]">
                  {npc.schedule.map((slot, idx) => (
                    <tr
                      key={idx}
                      className={idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/80'}
                    >
                      <td className="py-3 px-4 font-bold text-[#2f5414] whitespace-nowrap">
                        {slot.time}
                      </td>
                      <td className="py-3 px-4 text-[#4a311b]">{slot.days}</td>
                      <td className="py-3 px-4 text-[#765638]">
                        {slot.weather || 'ทุกสภาพอากาศ'}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#3b2614]">
                        {slot.location}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <CommentSection
          gameId={overview.id}
          gameSlug={overview.slug}
          targetType="NPC"
          targetKey={npc.slug}
          title={`ความคิดเห็นเกี่ยวกับ ${npc.nameTh} (${npc.nameEn})`}
        />
      </div>
    </div>
  );
}
