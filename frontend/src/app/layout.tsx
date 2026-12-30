import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Noto_Sans_Thai } from 'next/font/google';
import { Moon, Sprout } from 'lucide-react';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { TopProgressBar } from '@/components/TopProgressBar';

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-thai',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Wiki Moon — สมุดคู่มือบทสรุปเกมภาษาไทย & ฐานข้อมูลไอเทม NPC เควสต์',
  description:
    'คลังบทสรุปเกมภาษาไทยสไตล์สมุดบันทึกชาวไร่ รองรับหลายเกม เริ่มต้นด้วย Harvest Moon 64 ครบทั้งตารางไอเทม NPC ของที่ชอบ เควสต์ อีเวนต์ สถานที่ และตำราอาหาร',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={notoSansThai.variable}>
      <body className="min-h-screen flex flex-col antialiased">
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t-[3px] border-[#4c2e16] bg-[#7b4f2b] text-[#f6deb7] mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#f5c451] border-2 border-[#4c2e16] text-[#4c2e16] flex items-center justify-center">
                <Moon className="w-4 h-4 fill-current" />
              </span>
              <span className="font-bold text-[#fff8eb]">Wiki Moon Almanac</span>
              <span className="text-[#e7c99d] hidden sm:inline">
                — สมุดคู่มือบทสรุปเกมและฐานข้อมูลภาษาไทย
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#e7c99d]">
              <Sprout className="w-3.5 h-3.5 text-[#a7df75]" />
              <span>NestJS (TypeORM) + Next.js + Supabase PostgreSQL</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
