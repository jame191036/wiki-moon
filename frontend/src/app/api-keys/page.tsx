'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Gauge,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Search,
  Send,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  API_BASE_URL,
  checkApiKeyStatus,
  requestApiKey,
  verifyDeveloperApiKey,
  type ApiKeyStatusItem,
} from '@/lib/api';

const STATUS_BADGE: Record<
  ApiKeyStatusItem['status'],
  { label: string; style: string }
> = {
  PENDING: {
    label: 'รออนุมัติจากแอดมิน',
    style: 'bg-[#fef2cf] text-[#8f4f05] border-[#e5be63]',
  },
  ACTIVE: {
    label: 'เปิดใช้งานแล้ว',
    style: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
  },
  REVOKED: {
    label: 'ถูกระงับการใช้งาน',
    style: 'bg-[#fbe1e1] text-[#8e1b1b] border-[#e09393]',
  },
};

export default function ApiKeysPage() {
  // Request Form State
  const [name, setName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [purpose, setPurpose] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Status Checker State
  const [statusEmail, setStatusEmail] = useState('');
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusList, setStatusList] = useState<ApiKeyStatusItem[] | null>(null);

  // Key Tester State
  const [testKey, setTestKey] = useState('');
  const [testingKey, setTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Copy Code State
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const apiBaseClean = API_BASE_URL.replace(/\/$/, '');
  const curlExample = `curl -H "X-API-Key: wm_live_YOUR_API_KEY" \\
  "${apiBaseClean}/games/harvest-moon-64/items?limit=20"`;

  const fetchExample = `const res = await fetch("${apiBaseClean}/games/harvest-moon-64/calendar", {
  headers: {
    "X-API-Key": "wm_live_YOUR_API_KEY"
  }
});
const data = await res.json();`;

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);
    setSubmitting(true);
    try {
      const res = await requestApiKey({
        name: name.trim(),
        ownerEmail: ownerEmail.trim(),
        purpose: purpose.trim(),
      });
      setSubmitSuccess(res.message);
      setStatusEmail(res.ownerEmail);
      setName('');
      setPurpose('');
      // Immediately refresh status list for this email
      const st = await checkApiKeyStatus(res.ownerEmail);
      setStatusList(st.data);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'ไม่สามารถส่งคำขอได้',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusCheck(e: React.FormEvent) {
    e.preventDefault();
    setStatusError(null);
    setCheckingStatus(true);
    try {
      const res = await checkApiKeyStatus(statusEmail.trim());
      setStatusList(res.data);
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'ไม่สามารถตรวจสอบสถานะได้',
      );
    } finally {
      setCheckingStatus(false);
    }
  }

  async function handleVerifyKey(e: React.FormEvent) {
    e.preventDefault();
    if (!testKey.trim()) return;
    setTestingKey(true);
    setTestResult(null);
    try {
      const res = await verifyDeveloperApiKey(testKey.trim());
      setTestResult({
        ok: true,
        message: `${res.message} — เจ้าของคีย์: ${res.owner.name}`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : 'API Key ไม่ถูกต้องหรือถูกระงับแล้ว',
      });
    } finally {
      setTestingKey(false);
    }
  }

  async function copySnippet(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Banner */}
      <div className="almanac-card-deep p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-2xl bg-[#f5c451] border-2 border-[#4c2e16] text-[#3b2614] flex items-center justify-center shrink-0"
            style={{ boxShadow: '3px 3px 0px #4c2e16' }}
          >
            <KeyRound className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e6f3d8] text-[#2f5414] border border-[#9fc478]">
              <Lock className="w-3 h-3" />
              <span>Protected by X-API-Key & Rate Limiting</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#3b2614]">
              ขอใช้งาน Wiki Moon API Key
            </h1>
            <p className="text-sm text-[#5c3d22] max-w-2xl leading-relaxed">
              API ฐานข้อมูลเกมของ Wiki Moon ป้องกันด้วยการยืนยันตัวตนผ่าน Header{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#efe2ca] text-[#3b2614] font-semibold">
                X-API-Key
              </code>{' '}
              และจำกัดอัตราคำขอ (Rate Limit) เพื่อป้องกันบอตดูดข้อมูล — ส่งคำขอด้านล่างเพื่อรับคีย์สำหรับนำไปพัฒนาแอปหรือบอตของคุณได้เลย
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href={`${apiBaseClean}/docs`}
            target="_blank"
            rel="noreferrer"
            className="almanac-btn-cream px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Code2 className="w-4 h-4" />
            <span>เปิด Swagger Docs</span>
          </a>
          <Link
            href="/admin"
            className="almanac-btn-gold px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>แอดมินอนุมัติคีย์</span>
          </Link>
        </div>
      </div>

      {/* Security & Rate Limit Specs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="almanac-card p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#fef2cf] border border-[#dfc17a] text-[#8f4f05] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm text-[#3b2614]">
              บังคับแนบ Header X-API-Key
            </div>
            <p className="text-xs text-[#765638] mt-0.5 leading-relaxed">
              คำขอที่เรียกตรงเข้า Backend โดยไม่มีคีย์ที่ได้รับอนุมัติจะถูกปฏิเสธด้วย 401 ทันที
            </p>
          </div>
        </div>

        <div className="almanac-card p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#e6f3d8] border border-[#9fc478] text-[#2f5414] flex items-center justify-center shrink-0">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm text-[#3b2614]">
              Rate Limiting อัตโนมัติ
            </div>
            <p className="text-xs text-[#765638] mt-0.5 leading-relaxed">
              จำกัดสูงสุด 120 คำขอ/นาที ต่อ IP (และจำกัดเข้มขึ้นสำหรับจุดโพสต์และล็อกอิน)
            </p>
          </div>
        </div>

        <div className="almanac-card p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#e3effa] border border-[#9dbfe3] text-[#214b7a] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm text-[#3b2614]">
              เก็บคีย์แบบ SHA-256 Hash
            </div>
            <p className="text-xs text-[#765638] mt-0.5 leading-relaxed">
              หลังแอดมินอนุมัติ ระบบเก็บเฉพาะค่า Hash ในฐานข้อมูล และแสดงคีย์เต็มเพียงครั้งเดียว
            </p>
          </div>
        </div>
      </div>

      {/* Main Two Columns: Request Form + Status & Tester */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Request Form */}
        <div className="lg:col-span-7 almanac-card p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#3b2614]">
              แบบฟอร์มส่งคำขอ API Key
            </h2>
            <p className="text-xs text-[#765638] mt-0.5">
              เมื่อส่งคำขอแล้ว แอดมินจะตรวจสอบและอนุมัติคีย์ในหน้า Admin Panel -&gt; แท็บ API Keys
            </p>
          </div>

          {submitError && (
            <div className="rounded-xl bg-[#fbe1e1] border-2 border-[#e09393] px-4 py-3 flex items-start gap-2 text-xs font-semibold text-[#8e1b1b]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {submitSuccess && (
            <div className="rounded-xl bg-[#e6f3d8] border-2 border-[#9fc478] px-4 py-3 flex items-start gap-2 text-xs font-semibold text-[#2f5414]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitSuccess}</span>
            </div>
          )}

          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="req-name"
                className="block text-xs font-bold text-[#3b2614]"
              >
                ชื่อโปรเจกต์ หรือ ชื่อผู้ขอใช้งาน *
              </label>
              <input
                id="req-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น Harvest Moon 64 Discord Bot / แอปเช็กวันเกิด NPC"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="req-email"
                className="block text-xs font-bold text-[#3b2614]"
              >
                อีเมลติดต่อ (ใช้เช็กสถานะคำขอได้) *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="req-email"
                  type="email"
                  required
                  maxLength={180}
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="developer@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="req-purpose"
                className="block text-xs font-bold text-[#3b2614]"
              >
                วัตถุประสงค์การใช้งาน *
              </label>
              <textarea
                id="req-purpose"
                required
                minLength={8}
                maxLength={1000}
                rows={4}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="อธิบายสั้นๆ ว่าจะนำข้อมูลจาก Wiki Moon API ไปใช้งานอะไร..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22] leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="almanac-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังส่งคำขอ...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>ส่งคำขอรับ API Key</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Status Checker + Live Key Tester */}
        <div className="lg:col-span-5 space-y-5">
          {/* Status Checker */}
          <div className="almanac-card p-5 space-y-4">
            <h2 className="text-base font-bold text-[#3b2614] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#8f4f05]" />
              <span>ตรวจสอบสถานะคำขอ</span>
            </h2>
            <form onSubmit={handleStatusCheck} className="flex gap-2">
              <input
                type="email"
                required
                value={statusEmail}
                onChange={(e) => setStatusEmail(e.target.value)}
                placeholder="กรอกอีเมลที่ใช้ส่งคำขอ"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
              />
              <button
                type="submit"
                disabled={checkingStatus}
                className="almanac-btn-cream px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
              >
                {checkingStatus ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Search className="w-3.5 h-3.5" />
                )}
                <span>เช็ก</span>
              </button>
            </form>

            {statusError && (
              <div className="text-xs font-semibold text-[#8e1b1b] bg-[#fbe1e1] border border-[#e09393] rounded-xl px-3 py-2">
                {statusError}
              </div>
            )}

            {statusList !== null && (
              <div className="space-y-2.5">
                {statusList.length === 0 ? (
                  <div className="text-xs text-[#8b6b49] text-center py-3">
                    ไม่พบคำขอที่ใช้อีเมลนี้
                  </div>
                ) : (
                  statusList.map((item) => {
                    const badge = STATUS_BADGE[item.status];
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl bg-[#f5ecdc] border border-[#d8c19e] p-3 space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#3b2614] truncate">
                            {item.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        {item.keyPrefix && (
                          <div className="font-mono text-[11px] text-[#5c3d22]">
                            Key: {item.keyPrefix} (ใช้ไปแล้ว{' '}
                            {item.requestsCount.toLocaleString()} ครั้ง)
                          </div>
                        )}
                        {item.note && (
                          <div className="text-[11px] text-[#765638]">
                            หมายเหตุ: {item.note}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Live Key Tester */}
          <div className="almanac-card p-5 space-y-4">
            <h2 className="text-base font-bold text-[#3b2614] flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#4e8d32]" />
              <span>ทดสอบ API Key ของคุณ</span>
            </h2>
            <form onSubmit={handleVerifyKey} className="space-y-2.5">
              <input
                type="text"
                required
                value={testKey}
                onChange={(e) => setTestKey(e.target.value)}
                placeholder="วางคีย์ wm_live_..."
                className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white font-mono text-xs text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
              />
              <button
                type="submit"
                disabled={testingKey}
                className="w-full almanac-btn-gold py-2 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {testingKey ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <KeyRound className="w-3.5 h-3.5" />
                )}
                <span>ทดสอบการเชื่อมต่อด้วยคีย์นี้</span>
              </button>
            </form>

            {testResult && (
              <div
                className={`rounded-xl border-2 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold ${
                  testResult.ok
                    ? 'bg-[#e6f3d8] border-[#9fc478] text-[#2f5414]'
                    : 'bg-[#fbe1e1] border-[#e09393] text-[#8e1b1b]'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Code Examples */}
      <div className="almanac-card p-6 space-y-4">
        <h2 className="text-base font-bold text-[#3b2614] flex items-center gap-2">
          <Code2 className="w-4 h-4 text-[#7b4f2b]" />
          <span>ตัวอย่างการเรียกใช้งาน API ด้วย X-API-Key</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#3b2614] text-[#fff8eb] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#f3d7ad]">
              <span className="font-bold">cURL</span>
              <button
                type="button"
                onClick={() => copySnippet('curl', curlExample)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#5c3d22] hover:bg-[#7b4f2b] text-[#fff8eb] cursor-pointer"
              >
                {copiedId === 'curl' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#a7df75]" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>คัดลอก</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs font-mono overflow-x-auto leading-relaxed text-[#f7e7c8]">
              {curlExample}
            </pre>
          </div>

          <div className="rounded-xl bg-[#3b2614] text-[#fff8eb] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#f3d7ad]">
              <span className="font-bold">JavaScript / TypeScript (fetch)</span>
              <button
                type="button"
                onClick={() => copySnippet('fetch', fetchExample)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#5c3d22] hover:bg-[#7b4f2b] text-[#fff8eb] cursor-pointer"
              >
                {copiedId === 'fetch' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#a7df75]" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>คัดลอก</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs font-mono overflow-x-auto leading-relaxed text-[#f7e7c8]">
              {fetchExample}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
