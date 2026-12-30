import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  ExternalLink,
  Fish,
  Gamepad2,
  Heart,
  HeartHandshake,
  Map as MapIcon,
  MapPin,
  Package,
  Pickaxe,
  Sprout,
  Trophy,
  Users,
  Utensils,
} from 'lucide-react';
import { getGameOverview } from '@/lib/api';
import { GameSubNav } from '@/components/GameSubNav';
import { CommentSection } from '@/components/CommentSection';
import { ApiErrorState } from '@/components/ApiErrorState';
import { GuideCategoryIcon } from '@/components/WikiIcons';
import type { GameOverview } from '@/types/wiki';

export const dynamic = 'force-dynamic';

export default async function GameDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let game: GameOverview | null = null;
  let errorMsg: string | null = null;

  try {
    game = await getGameOverview(slug);
  } catch (err) {
    errorMsg = err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลเกมได้';
  }

  if (!game) {
    return <ApiErrorState message={errorMsg ?? undefined} />;
  }

  const quickDbCards = [
    {
      href: `/games/${game.slug}/calendar`,
      title: 'ปฏิทิน 4 ฤดู (Interactive)',
      desc: 'ดูวันเกิด NPC พร้อมของขวัญ เทศกาล และร้านที่เปิด-ปิดในแต่ละวัน',
      count: 4,
      countUnit: 'ฤดู',
      icon: Calendar,
      badge: 'bg-[#fef2cf] text-[#854d0e] border-[#e5be63]',
    },
    {
      href: `/games/${game.slug}/items`,
      title: 'ตารางไอเทม & พืชผัก',
      desc: 'ค้นหาไทย/อังกฤษ กรองตามฤดู ดูราคาซื้อ-ขาย และ NPC ที่ชอบ',
      count: game.counts.items,
      countUnit: 'รายการ',
      icon: Package,
      badge: 'bg-[#fef2cf] text-[#8f4f05] border-[#e5be63]',
    },
    {
      href: `/games/${game.slug}/npcs`,
      title: 'ตาราง NPC & สาวๆ ที่จีบได้',
      desc: 'วันเกิด ตารางเวลา อีเวนต์หัวใจ และของขวัญที่ชอบ/เกลียด',
      count: game.counts.npcs,
      countUnit: 'ตัวละคร',
      icon: Users,
      badge: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]',
    },
    {
      href: `/games/${game.slug}/quests`,
      title: 'เควสต์ เทศกาล & Power Berry',
      desc: 'พร้อมระบบ Checklist ติ๊กเก็บอัลบั้มรูปและ Power Berry ส่วนตัว',
      count: game.counts.quests,
      countUnit: 'รายการ',
      icon: Trophy,
      badge: 'bg-[#e3effa] text-[#214b7a] border-[#9dbfe3]',
    },
    {
      href: `/games/${game.slug}/locations`,
      title: 'สถานที่ & เวลาเปิด-ปิดร้าน',
      desc: 'เช็กวันหยุดร้านค้า เจ้าของร้าน และบริการของทุกสถานที่',
      count: game.counts.locations,
      countUnit: 'สถานที่',
      icon: MapPin,
      badge: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
    },
    {
      href: `/games/${game.slug}/recipes`,
      title: 'ตำราอาหาร (Recipes)',
      desc: 'ส่วนผสม วัตถุดิบ วัสดุอุปกรณ์ และ NPC ผู้แจกสูตรลับ',
      count: game.counts.recipes,
      countUnit: 'สูตร',
      icon: Utensils,
      badge: 'bg-[#fde8d7] text-[#943d11] border-[#e3a87b]',
    },
    {
      href: `/games/${game.slug}/fishing`,
      title: 'คู่มือตกปลา & ปลาในตำนาน',
      desc: 'จุดตกปลา เวลาที่เจอ วิธีรับเบ็ด เงื่อนไขกัปปะ และสมุดติ๊กสะสมปลา',
      count: null,
      countUnit: 'คู่มือ',
      icon: Fish,
      badge: 'bg-[#e3f1fa] text-[#1d5478] border-[#9ec5df]',
    },
    ...(game.slug === 'harvest-moon-64'
      ? [
          {
            href: `/games/${game.slug}/map`,
            title: 'แผนที่หมู่บ้านฟลาวเวอร์บัด (Interactive)',
            desc: 'คลิกดูจุดสำคัญ เช็กร้านเปิด-ปิดตามวัน/ฤดู จุดเก็บ Power Berry และ 5 สาว',
            count: null,
            countUnit: 'แผนที่',
            icon: MapIcon,
            badge: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
          },
          {
            href: `/games/${game.slug}/animals`,
            title: 'คู่มือสัตว์เลี้ยง ลูกวัว ม้า & สุนัข',
            desc: 'ระยะโต วันตั้งท้อง 21 วัน เกรดนม S/M/L/G พร้อมเครื่องคำนวณวันคลอดและรายได้',
            count: 5,
            countUnit: 'ชนิด',
            icon: HeartHandshake,
            badge: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]',
          },
          {
            href: `/games/${game.slug}/romance`,
            title: 'จีบ 5 สาว ระบบหัวใจ & อัลบั้มรูป 16 ใบ',
            desc: 'เทียบของฟรี 4 ฤดู เส้นทางคู่แข่ง ตัวจำลองแต้มหัวใจ 0–255 และ Checklist กันพลาดก่อนแต่งงาน',
            count: 16,
            countUnit: 'รูป',
            icon: Heart,
            badge: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]',
          },
          {
            href: `/games/${game.slug}/farm-mine`,
            title: 'ต่อเติมบ้าน 6 ส่วน & เหมืองฤดูหนาว',
            desc: 'คำนวณท่อนไม้ (Lumber) & งบ 48,000G พร้อมตารางแร่เหมืองฤดูหนาวและคอมโบบ่อน้ำพุร้อน',
            count: 6,
            countUnit: 'ส่วน',
            icon: Pickaxe,
            badge: 'bg-[#fef2cf] text-[#8f4f05] border-[#e5be63]',
          },
        ]
      : []),
    {
      href: `/games/${game.slug}/tools`,
      title: 'เครื่องมือคำนวณ & สำรองข้อมูล',
      desc: 'วิเคราะห์กำไรพืชผักต่อวัน ประเมินฉากจบ และ Export/Import ข้อมูลส่วนตัว',
      count: null,
      countUnit: 'เครื่องมือ',
      icon: Calculator,
      badge: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
    },
  ];

  return (
    <div>
      <GameSubNav
        gameSlug={game.slug}
        gameTitle={game.titleEn}
        counts={game.counts}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Almanac Game Header Card */}
        <section className="almanac-card-deep overflow-hidden">
          {(game.bannerImage || game.coverImage) && (
            <div className="h-44 sm:h-52 w-full overflow-hidden border-b-2 border-[#4c2e16] bg-[#5c3d22]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={game.bannerImage || game.coverImage || ''}
                alt={game.titleEn}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="bg-[#7b4f2b] border-b-2 border-[#4c2e16] px-6 py-5 text-[#fff8eb]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#f6deb7] mb-2">
              <span className="inline-flex items-center gap-1.5 bg-[#5c3d22] border border-[#4c2e16] px-2.5 py-0.5 rounded-full font-bold">
                <Gamepad2 className="w-3.5 h-3.5 text-[#f5c451]" />
                {game.platform}
              </span>
              {game.releaseYear && (
                <span className="bg-[#5c3d22] border border-[#4c2e16] px-2.5 py-0.5 rounded-full font-semibold">
                  ปี {game.releaseYear}
                </span>
              )}
              <span className="bg-[#5c3d22] border border-[#4c2e16] px-2.5 py-0.5 rounded-full font-semibold">
                {game.genre}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
              สมุดบทสรุป {game.titleEn}
            </h1>
            <p className="text-[#f6deb7] text-sm sm:text-base mt-0.5 font-medium">
              {game.titleTh}
            </p>
          </div>
          <div className="px-6 py-4 bg-[#fffaf0] text-sm text-[#5c3d22] leading-relaxed">
            {game.description}
          </div>
        </section>

        {/* Classic 12-Chapter Table in Harvest Storybook Style */}
        <section className="almanac-card overflow-hidden">
          <div className="bg-[#efe2ca] border-b-2 border-[#5c3d22] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#3b2614] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#4e8d32]" />
                <span>สารบัญบทสรุปหลัก 12 หัวข้อ — ลูกกลิ้งเมาส์จะได้ไม่พัง</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#765638] mt-0.5">
                กดเลือกหัวข้อที่ต้องการอ่าน หรือกดปุ่มตารางเพื่อเปิดฐานข้อมูลแบบค้นหาและกรองได้ทันที
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-[#e6f3d8] border border-[#4e8d32] text-[#2f5414] self-start sm:self-center shrink-0">
              <Sprout className="w-3.5 h-3.5" /> ครบ {game.guides.length} บท
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f5ecdc] border-b-2 border-[#cfb289] text-[#4c2e16] text-xs sm:text-sm">
                  <th className="py-3 px-4 sm:px-6 font-bold w-[38%] sm:w-[34%]">
                    หัวข้อบทสรุปหลัก
                  </th>
                  <th className="py-3 px-4 sm:px-6 font-bold">คำอธิบายเนื้อหา</th>
                  <th className="py-3 px-4 font-bold text-right w-40 hidden sm:table-cell">
                    เปิดดู
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3d2b6] text-sm">
                {game.guides.map((guide, index) => (
                  <tr
                    key={guide.id}
                    className={`${
                      index % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/80'
                    } hover:bg-[#fef4d8] transition-colors`}
                  >
                    <td className="py-3.5 px-4 sm:px-6 align-top">
                      <Link
                        href={`/games/${game.slug}/guides/${guide.slug}`}
                        className="group inline-flex items-center gap-2.5 font-bold text-[#3b2614] hover:text-[#4e8d32]"
                      >
                        <span className="w-8 h-8 rounded-lg bg-[#efe2ca] border border-[#bfa27a] text-[#5c3d22] group-hover:bg-[#e6f3d8] group-hover:border-[#4e8d32] group-hover:text-[#2f5414] flex items-center justify-center shrink-0 transition-colors">
                          <GuideCategoryIcon category={guide.category} className="w-4 h-4" />
                        </span>
                        <div>
                          <span className="text-[11px] font-mono text-[#8b6b49] mr-1.5">
                            {String(index + 1).padStart(2, '0')}.
                          </span>
                          <span className="underline decoration-[#b89468] underline-offset-4 group-hover:decoration-[#4e8d32]">
                            {guide.title}
                          </span>
                        </div>
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-[#5c3d22] leading-relaxed">
                      {guide.summary}
                    </td>
                    <td className="py-3.5 px-4 text-right align-top hidden sm:table-cell">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/games/${game.slug}/guides/${guide.slug}`}
                          className="almanac-btn-primary inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg"
                        >
                          <span>อ่าน</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                        {guide.linkedRoute && (
                          <Link
                            href={`/games/${game.slug}/${guide.linkedRoute}`}
                            className="almanac-btn-cream inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg"
                            title="เปิดตารางข้อมูลแบบค้นหาได้"
                          >
                            <ExternalLink className="w-3 h-3 text-[#7b4f2b]" />
                            <span>ตาราง</span>
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Interactive Database Cards */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#3b2614]">
              สมุดฐานข้อมูลแบบค้นหาได้ (Interactive Tables)
            </h2>
            <p className="text-sm text-[#765638]">
              ค้นหาได้ทั้งภาษาไทยและภาษาอังกฤษ กรองตามฤดูกาล หมวดหมู่ และติ๊กเก็บความคืบหน้าได้
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickDbCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group almanac-card p-5 hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center ${card.badge}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#efe2ca] border border-[#cfb289] text-[#4c2e16]">
                      {card.count !== null ? `${card.count} ${card.countUnit}` : card.countUnit}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-[#3b2614] group-hover:text-[#4e8d32] transition-colors flex items-center gap-1.5">
                      <span>{card.title}</span>
                      <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </h3>
                    <p className="text-xs text-[#765638] mt-1 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Guestbook Comments */}
        <CommentSection
          gameId={game.id}
          gameSlug={game.slug}
          targetType="GAME"
          targetKey={game.slug}
          title={`สมุดเยี่ยมและแชร์เทคนิค ${game.titleEn}`}
        />
      </div>
    </div>
  );
}
