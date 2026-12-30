import Link from 'next/link';
import { BookOpen, Code2, KeyRound, Library, Moon, ShieldCheck } from 'lucide-react';
import { GlobalSearchTrigger } from '@/components/GlobalSearchModal';

export function Navbar() {
  const docsUrl = `${(
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'
  ).replace(/\/$/, '')}/docs`;

  return (
    <header className="sticky top-0 z-40 bg-[#7b4f2b] border-b-[3px] border-[#4c2e16] text-[#fff8eb] shadow-md">
      <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div
            className="w-10 h-10 rounded-xl bg-[#f5c451] border-2 border-[#4c2e16] text-[#4c2e16] flex items-center justify-center group-hover:-translate-y-0.5 transition-transform"
            style={{ boxShadow: '2px 2px 0px #4c2e16' }}
          >
            <Moon className="w-5 h-5 fill-[#4c2e16]" />
          </div>
          <div>
            <div className="font-bold text-lg leading-tight text-[#fff8eb] tracking-tight">
              Wiki Moon
            </div>
            <div className="text-[11px] text-[#f3d7ad] leading-tight hidden sm:block">
              สมุดบันทึกคู่มือเกม & ฐานข้อมูล
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-2 text-xs sm:text-sm font-bold">
          <GlobalSearchTrigger />
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#643e1f] border-2 border-[#4c2e16] text-[#f7e2c1] hover:bg-[#57351a] hover:text-white transition-colors"
          >
            <Library className="w-4 h-4" />
            <span className="hidden lg:inline">ชั้นหนังสือเกม</span>
          </Link>
          <Link
            href="/games/harvest-moon-64"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f5c451] border-2 border-[#4c2e16] text-[#3b2614] hover:bg-[#f9d26f] transition-colors"
            style={{ boxShadow: '2px 2px 0px #4c2e16' }}
          >
            <BookOpen className="w-4 h-4" />
            <span>Harvest Moon 64</span>
          </Link>
          <Link
            href="/api-keys"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#643e1f]/90 border-2 border-[#4c2e16] text-[#f7e2c1] hover:bg-[#57351a] hover:text-white transition-colors"
            title="ขอรับและทดสอบ Developer API Key"
          >
            <KeyRound className="w-4 h-4 text-[#f5c451]" />
            <span className="hidden lg:inline">ขอ API Key</span>
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#643e1f]/90 border-2 border-[#4c2e16] text-[#f7e2c1] hover:bg-[#57351a] hover:text-white transition-colors"
            title="เข้าสู่หน้าจัดการแอดมิน (Admin Panel)"
          >
            <ShieldCheck className="w-4 h-4 text-[#a7df75]" />
            <span className="hidden md:inline">Admin</span>
          </Link>
          <a
            href={docsUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#643e1f]/80 border-2 border-[#4c2e16] text-[#f3d7ad] hover:text-white transition-colors"
            title="Swagger REST API Documentation"
          >
            <Code2 className="w-4 h-4" />
            <span>API</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
