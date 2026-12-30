'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Calculator,
  Calendar,
  Fish,
  Gamepad2,
  Heart,
  HeartHandshake,
  Map as MapIcon,
  MapPin,
  Package,
  Pickaxe,
  Trophy,
  Users,
  Utensils,
} from 'lucide-react';
import type { GameCounts } from '@/types/wiki';

interface GameSubNavProps {
  gameSlug: string;
  gameTitle: string;
  counts?: GameCounts;
}

export function GameSubNav({ gameSlug, gameTitle, counts }: GameSubNavProps) {
  const pathname = usePathname();
  const base = `/games/${gameSlug}`;

  const tabs = [
    {
      href: base,
      label: 'สารบัญหลัก',
      count: counts?.guides,
      icon: BookOpen,
      isActive: pathname === base || pathname.startsWith(`${base}/guides`),
    },
    {
      href: `${base}/calendar`,
      label: 'ปฏิทิน 4 ฤดู',
      icon: Calendar,
      isActive: pathname.startsWith(`${base}/calendar`),
    },
    ...(gameSlug === 'harvest-moon-64'
      ? [
          {
            href: `${base}/map`,
            label: 'แผนที่หมู่บ้าน',
            icon: MapIcon,
            isActive: pathname.startsWith(`${base}/map`),
          },
          {
            href: `${base}/animals`,
            label: 'สัตว์เลี้ยง',
            icon: HeartHandshake,
            isActive: pathname.startsWith(`${base}/animals`),
          },
          {
            href: `${base}/romance`,
            label: 'จีบสาว & 16 รูป',
            icon: Heart,
            isActive: pathname.startsWith(`${base}/romance`),
          },
          {
            href: `${base}/farm-mine`,
            label: 'บ้าน & เหมือง',
            icon: Pickaxe,
            isActive: pathname.startsWith(`${base}/farm-mine`),
          },
        ]
      : []),
    {
      href: `${base}/items`,
      label: 'ตารางไอเทม',
      count: counts?.items,
      icon: Package,
      isActive: pathname.startsWith(`${base}/items`),
    },
    {
      href: `${base}/npcs`,
      label: 'NPC & สาวๆ',
      count: counts?.npcs,
      icon: Users,
      isActive: pathname.startsWith(`${base}/npcs`),
    },
    {
      href: `${base}/quests`,
      label: 'เควสต์ & เทศกาล',
      count: counts?.quests,
      icon: Trophy,
      isActive: pathname.startsWith(`${base}/quests`),
    },
    {
      href: `${base}/locations`,
      label: 'สถานที่เปิด-ปิด',
      count: counts?.locations,
      icon: MapPin,
      isActive: pathname.startsWith(`${base}/locations`),
    },
    {
      href: `${base}/recipes`,
      label: 'ตำราอาหาร',
      count: counts?.recipes,
      icon: Utensils,
      isActive: pathname.startsWith(`${base}/recipes`),
    },
    {
      href: `${base}/fishing`,
      label: 'การตกปลา',
      icon: Fish,
      isActive: pathname.startsWith(`${base}/fishing`),
    },
    {
      href: `${base}/tools`,
      label: 'เครื่องมือคำนวณ',
      icon: Calculator,
      isActive: pathname.startsWith(`${base}/tools`),
    },
  ];

  return (
    <div className="bg-[#efe2ca] border-b-2 border-[#5c3d22] sticky top-16 z-30">
      <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto py-2.5">
          <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-bold text-[#4c2e16] bg-[#fffaf0] border-2 border-[#5c3d22] rounded-lg px-2.5 py-1.5 mr-1 shrink-0">
            <Gamepad2 className="w-3.5 h-3.5 text-[#4e8d32]" />
            {gameTitle}
          </span>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border-2 transition-all ${
                  tab.isActive
                    ? 'bg-[#4e8d32] text-white border-[#2f5414] shadow-[2px_2px_0px_#2f5414]'
                    : 'bg-[#fffaf0] text-[#5c3d22] border-[#bfa27a] hover:border-[#5c3d22] hover:bg-[#fef4d8]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${
                      tab.isActive
                        ? 'bg-white/25 text-white'
                        : 'bg-[#efe2ca] text-[#5c3d22]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
