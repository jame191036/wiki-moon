'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  User,
} from 'lucide-react';
import { adminGetMe, adminLogin, getAdminToken } from '@/lib/admin-api';
import { emitNavigationStart } from '@/components/TopProgressBar';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setChecking(false);
      return;
    }

    adminGetMe()
      .then(() => {
        emitNavigationStart();
        router.replace('/admin');
      })
      .catch(() => {
        setChecking(false);
      });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await adminLogin(username.trim(), password);
      emitNavigationStart();
      router.replace('/admin');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'ไม่สามารถเข้าสู่ระบบได้',
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#765638] hover:text-[#3b2614] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>กลับหน้าชั้นหนังสือเกม</span>
        </Link>
      </div>

      <div className="almanac-card-deep p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2.5">
          <div
            className="w-14 h-14 mx-auto rounded-2xl bg-[#f5c451] border-2 border-[#4c2e16] text-[#3b2614] flex items-center justify-center"
            style={{ boxShadow: '3px 3px 0px #4c2e16' }}
          >
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#3b2614]">
              Wiki Moon Admin
            </h1>
            <p className="text-xs text-[#765638] mt-1">
              เข้าสู่ระบบผู้ดูแลเพื่อจัดการข้อมูลเกม บทสรุป และคอมเมนต์
            </p>
          </div>
        </div>

        {checking ? (
          <div className="py-6 flex flex-col items-center gap-2 text-xs text-[#765638]">
            <Loader2 className="w-5 h-5 animate-spin text-[#4e8d32]" />
            <span>กำลังตรวจสอบสถานะการเข้าสู่ระบบ...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-[#fbe1e1] border-2 border-[#e09393] px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-[#8e1b1b]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-username"
                className="block text-xs font-bold text-[#3b2614]"
              >
                ชื่อผู้ใช้ (Username)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="กรอกชื่อผู้ใช้"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-[#3b2614]"
              >
                รหัสผ่าน (Password)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านแอดมิน"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#765638] hover:text-[#3b2614] cursor-pointer"
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full almanac-btn-primary py-2.5 px-4 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังเข้าสู่ระบบ...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>เข้าสู่ระบบ Admin Panel</span>
                </>
              )}
            </button>

            <div className="pt-2 border-t border-dashed border-[#d8c19e] text-[11px] text-[#765638] leading-relaxed">
              ระบบป้องกันด้วย <strong>JWT Bearer Auth Guard</strong> — เฉพาะผู้ดูแลระบบที่ได้รับอนุญาตเท่านั้น
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
