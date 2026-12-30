import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Cherry,
  Gamepad2,
  Heart,
  Library,
  MapPin,
  MessageSquare,
  Package,
  Sprout,
  Star,
  Trophy,
  Users,
  Utensils,
} from 'lucide-react';
import { getGames, getNpcs } from '@/lib/api';
import { ApiErrorState } from '@/components/ApiErrorState';
import { NpcEmblemIcon } from '@/components/WikiIcons';
import { SEASON_LABELS } from '@/lib/labels';
import type { Game, Npc } from '@/types/wiki';

export const dynamic = 'force-dynamic';

const UPCOMING_GAMES = [
  {
    titleEn: 'Story of Seasons: Friends of Mineral Town',
    titleTh: 'สตอรี่ออฟซีซั่นส์: มิเนรัลทาวน์ (Remake)',
    platform: 'Switch / PC',
  },
  {
    titleEn: 'Stardew Valley',
    titleTh: 'สตาร์ดิวแวลลีย์ (Pelican Town)',
    platform: 'PC / Switch / Mobile',
  },
];

export default async function HomePage() {
  let games: Game[] = [];
  let featuredBachelorettes: Npc[] = [];
  let loadError: string | null = null;

  try {
    games = await getGames();
    if (games.length > 0) {
      const npcRes = await getNpcs(games[0].slug).catch(() => null);
      if (npcRes) {
        featuredBachelorettes = npcRes.data
          .filter((n) => n.role === 'BACHELORETTE')
          .slice(0, 5);
      }
    }
  } catch (err) {
    loadError = err instanceof Error ? err.message : 'Connection failed';
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Storybook Hero Almanac Spread */}
      <section className="almanac-card-deep p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6f3d8] border-2 border-[#4e8d32] text-[#2f5414] text-xs font-bold">
            <Sprout className="w-3.5 h-3.5" />
            <span>สมุดคู่มือเกมภาษาไทย • ค้นหาได้ทั้งไทยและอังกฤษ</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#3b2614] leading-snug">
            ยินดีต้อนรับสู่ Wiki Moon Almanac
            <span className="block text-[#4e8d32] mt-1">
              คลังบทสรุปเกม ตารางไอเทม NPC และเควสต์
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#6b4c30] leading-relaxed max-w-2xl">
            ออกแบบสไตล์สมุดบันทึกชาวไร่ที่อ่านง่าย สบายตา พร้อมระบบค้นหาไอเทม
            ตารางของขวัญ NPC ตัวช่วยติ๊ก Checklist และสมุดเยี่ยมพูดคุยกับเพื่อนเกมเมอร์
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/games/harvest-moon-64"
              className="almanac-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
            >
              <BookOpen className="w-4 h-4" />
              <span>เปิดสมุดบทสรุป Harvest Moon 64</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/games/harvest-moon-64/npcs"
              className="almanac-btn-gold inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
            >
              <Heart className="w-4 h-4" />
              <span>ตารางจีบสาว & ชาวเมือง</span>
            </Link>
            <Link
              href="/games/harvest-moon-64/items"
              className="almanac-btn-cream inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold"
            >
              <Package className="w-4 h-4 text-[#7b4f2b]" />
              <span>ตารางไอเทม</span>
            </Link>
          </div>
        </div>

        {/* Farmer Goal Ledger */}
        <div className="lg:col-span-4 rounded-2xl bg-[#efe2ca] border-2 border-dashed border-[#8f6a44] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#4c2e16] pb-2 border-b border-[#d5bc96]">
            <Star className="w-4 h-4 fill-[#f5c451] text-[#8f4f05]" />
            <span>เป้าหมาย Harvest Moon 64</span>
          </div>
          <div className="space-y-2.5 text-xs text-[#5c3d22]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Cherry className="w-4 h-4 text-[#9b2c4e]" /> Power Berry
              </span>
              <strong className="text-[#3b2614]">10 + 1 สีฟ้า</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#214b7a]" /> อัลบั้มรูปความทรงจำ
              </span>
              <strong className="text-[#3b2614]">16 ใบ</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#943d11]" /> สมุดสูตรอาหาร
              </span>
              <strong className="text-[#3b2614]">35 เมนู</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#9b2c4e]" /> สาวๆ ที่จีบได้
              </span>
              <strong className="text-[#3b2614]">5 คน</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#8f4f05]" /> วันประเมินฟาร์ม
              </span>
              <strong className="text-[#2f5414]">1 ฤดูร้อน ปีที่ 3</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Bachelorettes Polaroid Preview Strip */}
      {featuredBachelorettes.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#3b2614] flex items-center gap-2">
                <Heart className="w-5 h-5 fill-[#c94a6a] text-[#9b2c4e]" />
                <span>อัลบั้มสาวๆ แห่งหมู่บ้านฟลาวเวอร์บัด</span>
              </h2>
              <p className="text-xs text-[#765638] mt-0.5">
                คลิกที่การ์ดเพื่อดูวันเกิด ตารางเวลา และตารางของขวัญที่ชอบทั้งหมด
              </p>
            </div>
            <Link
              href="/games/harvest-moon-64/npcs"
              className="text-xs font-bold text-[#4e8d32] hover:underline inline-flex items-center gap-1"
            >
              <span>ดูชาวเมืองทั้งหมด</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {featuredBachelorettes.map((npc) => {
              const loved = (npc.preferences ?? [])
                .filter((p) => p.level === 'LOVE')
                .map((p) => p.item?.nameTh)
                .filter(Boolean)
                .slice(0, 2)
                .join(', ');

              return (
                <Link
                  key={npc.id}
                  href={`/games/${games[0].slug}/npcs/${npc.slug}`}
                  className="group bg-[#fffaf0] rounded-2xl border-2 border-[#5c3d22] p-3.5 text-center hover:-translate-y-1 transition-all"
                  style={{ boxShadow: '4px 4px 0px #b89468' }}
                >
                  <div className="aspect-square rounded-xl bg-gradient-to-br from-[#fde7ee] via-[#fef4d8] to-[#e6f3d8] border-2 border-[#d8be98] flex items-center justify-center mb-3 text-[#7b4f2b] group-hover:scale-[1.02] transition-transform overflow-hidden">
                    {npc.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={npc.imageUrl}
                        alt={npc.nameTh}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-[#fffaf0] border-2 border-[#5c3d22] flex items-center justify-center text-[#9b2c4e]">
                        <NpcEmblemIcon slug={npc.slug} role={npc.role} className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div className="font-bold text-sm text-[#3b2614] group-hover:text-[#4e8d32]">
                    {npc.nameTh}
                  </div>
                  <div className="text-[11px] text-[#765638]">
                    {npc.nameEn}
                    {npc.birthdaySeason && npc.birthdayDay
                      ? ` • ${npc.birthdayDay} ${SEASON_LABELS[npc.birthdaySeason].th}`
                      : ''}
                  </div>
                  {loved && (
                    <div className="mt-2 inline-flex items-center justify-center gap-1 max-w-full text-[11px] bg-[#fef2cf] text-[#6d4013] border border-[#dfc17a] rounded-lg px-2 py-0.5 font-semibold truncate">
                      <Heart className="w-3 h-3 fill-[#c94a6a] text-[#9b2c4e] shrink-0" />
                      <span className="truncate">{loved}</span>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Game Bookshelf */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#3b2614] flex items-center gap-2">
            <Library className="w-6 h-6 text-[#7b4f2b]" />
            <span>ชั้นหนังสือบทสรุปเกม</span>
          </h2>
          <p className="text-sm text-[#765638] mt-0.5">
            เลือกเกมที่ต้องการเพื่อเปิดสารบัญ 12 หัวข้อ ตารางข้อมูล และคอมเมนต์
          </p>
        </div>

        {loadError ? (
          <ApiErrorState message={loadError} />
        ) : games.length === 0 ? (
          <ApiErrorState message="เชื่อมต่อ API สำเร็จ แต่ยังไม่มีข้อมูลเกมในฐานข้อมูล กรุณารันคำสั่ง npm.cmd run seed เพื่อเพิ่มข้อมูล Harvest Moon 64 ครับ" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {games.map((game) => (
              <div
                key={game.id}
                className="almanac-card-deep overflow-hidden flex flex-col"
              >
                {game.coverImage && (
                  <div className="h-44 sm:h-48 w-full overflow-hidden border-b-2 border-[#4c2e16] bg-[#5c3d22]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={game.coverImage}
                      alt={game.titleEn}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="bg-[#7b4f2b] border-b-2 border-[#4c2e16] px-6 py-4 text-[#fff8eb]">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#f3d7ad] mb-1.5">
                    <span className="inline-flex items-center gap-1.5 font-bold bg-[#5c3d22] border border-[#4c2e16] px-2.5 py-0.5 rounded-full">
                      <Gamepad2 className="w-3.5 h-3.5 text-[#f5c451]" />
                      {game.platform}
                    </span>
                    {game.releaseYear && <span>ปีที่วางจำหน่าย {game.releaseYear}</span>}
                  </div>
                  <h3 className="text-2xl font-bold">{game.titleEn}</h3>
                  <p className="text-[#f6deb7] text-sm">{game.titleTh}</p>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <p className="text-sm text-[#5c3d22] leading-relaxed">
                    {game.description}
                  </p>

                  {game.counts && (
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                      {[
                        { icon: BookOpen, count: game.counts.guides, label: 'หัวข้อ', color: 'text-[#4e8d32]' },
                        { icon: Package, count: game.counts.items, label: 'ไอเทม', color: 'text-[#8f4f05]' },
                        { icon: Users, count: game.counts.npcs, label: 'NPC', color: 'text-[#9b2c4e]' },
                        { icon: Trophy, count: game.counts.quests, label: 'เควสต์', color: 'text-[#214b7a]' },
                        { icon: MapPin, count: game.counts.locations, label: 'สถานที่', color: 'text-[#1d5478]' },
                        { icon: Utensils, count: game.counts.recipes, label: 'สูตรอาหาร', color: 'text-[#943d11]' },
                      ].map((stat) => {
                        const Icon = stat.icon;
                        return (
                          <div
                            key={stat.label}
                            className="rounded-xl bg-[#f5ecdc] border border-[#cfb289] py-2 px-1"
                          >
                            <Icon className={`w-4 h-4 mx-auto mb-1 ${stat.color}`} />
                            <div className="text-sm font-bold text-[#3b2614]">
                              {stat.count}
                            </div>
                            <div className="text-[11px] text-[#765638]">
                              {stat.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-dashed border-[#d8be98]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#765638]">
                      <MessageSquare className="w-3.5 h-3.5 text-[#4e8d32]" />
                      {game.counts?.comments ?? 0} ความคิดเห็น
                    </span>
                    <Link
                      href={`/games/${game.slug}`}
                      className="almanac-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold"
                    >
                      <span>เปิดสมุดบทสรุป</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {/* Upcoming Multi-game Slot */}
            <div className="rounded-2xl bg-[#efe2ca]/70 border-2 border-dashed border-[#9c764c] p-6 flex flex-col justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5c3d22] bg-[#fffaf0] border border-[#b89468] px-3 py-1 rounded-full mb-3">
                  <Sprout className="w-3.5 h-3.5 text-[#4e8d32]" />
                  รองรับหลายเกมในฐานข้อมูลเดียว
                </span>
                <h3 className="text-lg font-bold text-[#3b2614]">
                  เล่มถัดไปที่พร้อมเพิ่มเข้าสู่ Wiki Moon
                </h3>
                <p className="text-sm text-[#6b4c30] mt-1 leading-relaxed">
                  โครงสร้าง TypeORM Entity ทั้งหมดผูกกับ <code className="text-xs bg-[#fffaf0] border border-[#cfb289] px-1.5 py-0.5 rounded">gameId</code>{' '}
                  พร้อมขยายเพิ่มบทสรุปเกมใหม่ได้ทันทีโดยไม่ต้องแก้สคีมาฐานข้อมูล
                </p>
              </div>
              <div className="space-y-2.5">
                {UPCOMING_GAMES.map((g) => (
                  <div
                    key={g.titleEn}
                    className="bg-[#fffaf0] rounded-xl border-2 border-[#cfb289] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#3b2614]">
                        {g.titleEn}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#efe2ca] text-[#5c3d22]">
                        {g.platform}
                      </span>
                    </div>
                    <div className="text-xs text-[#765638] mt-0.5">{g.titleTh}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
