'use client';

import { useMemo, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  adminApproveApiKey,
  adminCreateApiKey,
  adminDeleteApiKey,
  adminRevokeApiKey,
  type AdminApiKeyRow,
} from '@/lib/admin-api';

const STATUS_STYLE: Record<
  AdminApiKeyRow['status'],
  { label: string; badge: string }
> = {
  PENDING: {
    label: 'รออนุมัติ',
    badge: 'bg-[#fef2cf] text-[#8f4f05] border-[#e5be63]',
  },
  ACTIVE: {
    label: 'ใช้งานได้',
    badge: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
  },
  REVOKED: {
    label: 'ระงับแล้ว',
    badge: 'bg-[#fbe1e1] text-[#8e1b1b] border-[#e09393]',
  },
};

interface AdminApiKeysPanelProps {
  keys: AdminApiKeyRow[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', message: string) => void;
}

export function AdminApiKeysPanel({
  keys,
  onRefresh,
  onToast,
}: AdminApiKeysPanelProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | AdminApiKeyRow['status']
  >('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Create direct key modal
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [purpose, setPurpose] = useState('');
  const [note, setNote] = useState('');
  const [creating, setCreating] = useState(false);

  // One-time revealed key modal
  const [revealed, setRevealed] = useState<{
    keyName: string;
    plainTextKey: string;
    warning: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const counts = useMemo(
    () => ({
      ALL: keys.length,
      PENDING: keys.filter((k) => k.status === 'PENDING').length,
      ACTIVE: keys.filter((k) => k.status === 'ACTIVE').length,
      REVOKED: keys.filter((k) => k.status === 'REVOKED').length,
    }),
    [keys],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return keys.filter((k) => {
      if (statusFilter !== 'ALL' && k.status !== statusFilter) return false;
      if (!q) return true;
      return (
        k.name.toLowerCase().includes(q) ||
        k.ownerEmail.toLowerCase().includes(q) ||
        k.purpose.toLowerCase().includes(q) ||
        (k.keyPrefix ?? '').toLowerCase().includes(q)
      );
    });
  }, [keys, search, statusFilter]);

  async function handleApprove(row: AdminApiKeyRow) {
    setBusyId(row.id);
    try {
      const res = await adminApproveApiKey(row.id);
      setRevealed({
        keyName: row.name,
        plainTextKey: res.plainTextKey,
        warning: res.warning,
      });
      onToast('success', `อนุมัติและสร้าง API Key ให้ "${row.name}" แล้ว`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'อนุมัติไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  async function handleRevoke(row: AdminApiKeyRow) {
    const ok = window.confirm(
      `ยืนยันระงับ API Key ของ "${row.name}" ใช่หรือไม่? (คีย์นี้จะไม่สามารถใช้งานได้อีก)`,
    );
    if (!ok) return;
    setBusyId(row.id);
    try {
      await adminRevokeApiKey(row.id);
      onToast('success', `ระงับคีย์ของ "${row.name}" เรียบร้อยแล้ว`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'ระงับคีย์ไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(row: AdminApiKeyRow) {
    const ok = window.confirm(
      `ยืนยันลบรายการ API Key "${row.name}" ออกจากฐานข้อมูลใช่หรือไม่?`,
    );
    if (!ok) return;
    setBusyId(row.id);
    try {
      await adminDeleteApiKey(row.id);
      onToast('success', `ลบรายการ "${row.name}" เรียบร้อยแล้ว`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'ลบรายการไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await adminCreateApiKey({
        name: name.trim(),
        ownerEmail: ownerEmail.trim(),
        purpose: purpose.trim(),
        note: note.trim() || undefined,
      });
      setCreateOpen(false);
      setName('');
      setOwnerEmail('');
      setPurpose('');
      setNote('');
      setRevealed({
        keyName: res.apiKey.name,
        plainTextKey: res.plainTextKey,
        warning: res.warning,
      });
      onToast('success', 'สร้าง API Key ใหม่พร้อมใช้งานทันทีแล้ว');
      await onRefresh();
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'สร้าง API Key ไม่สำเร็จ',
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleCopyKey(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="almanac-card p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: 'ALL', label: `ทั้งหมด (${counts.ALL})` },
              { key: 'PENDING', label: `รออนุมัติ (${counts.PENDING})` },
              { key: 'ACTIVE', label: `ใช้งานได้ (${counts.ACTIVE})` },
              { key: 'REVOKED', label: `ระงับแล้ว (${counts.REVOKED})` },
            ] as { key: 'ALL' | AdminApiKeyRow['status']; label: string }[]
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all ${
                statusFilter === f.key
                  ? 'bg-[#f5c451] border-[#5c3d22] text-[#3b2614]'
                  : 'bg-[#f5ecdc] border-[#cfb289] text-[#6b4c30] hover:border-[#5c3d22]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8b6b49] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อโปรเจกต์ อีเมล หรือ Prefix คีย์..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void onRefresh()}
              className="almanac-btn-cream px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>รีเฟรช</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="almanac-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>สร้าง API Key ทันที</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="almanac-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#efe2ca] text-[#3b2614] border-b-2 border-[#5c3d22]">
                <th className="py-3 px-4 font-bold text-xs">โปรเจกต์ & ผู้ขอ</th>
                <th className="py-3 px-4 font-bold text-xs">วัตถุประสงค์</th>
                <th className="py-3 px-4 font-bold text-xs">สถานะ & คีย์</th>
                <th className="py-3 px-4 font-bold text-xs">การใช้งาน</th>
                <th className="py-3 px-4 font-bold text-xs">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3d2b6]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-xs text-[#8b6b49]"
                  >
                    ยังไม่มีรายการ API Key ในหมวดนี้
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => {
                  const st = STATUS_STYLE[row.status];
                  const isBusy = busyId === row.id;
                  return (
                    <tr
                      key={row.id}
                      className={
                        idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'
                      }
                    >
                      <td className="py-3 px-4 align-top">
                        <div className="font-bold text-[#3b2614]">
                          {row.name}
                        </div>
                        <div className="text-xs text-[#765638]">
                          {row.ownerEmail}
                        </div>
                        <div className="text-[11px] text-[#8b6b49] mt-0.5">
                          ขอเมื่อ{' '}
                          {new Date(row.createdAt).toLocaleString('th-TH')}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top text-xs text-[#4a311b] max-w-xs">
                        {row.purpose}
                        {row.note && (
                          <div className="text-[11px] text-[#765638] mt-1">
                            หมายเหตุ: {row.note}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top space-y-1">
                        <span
                          className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${st.badge}`}
                        >
                          {st.label}
                        </span>
                        {row.keyPrefix && (
                          <div className="font-mono text-xs text-[#5c3d22]">
                            {row.keyPrefix}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top text-xs text-[#5c3d22]">
                        <div className="font-bold">
                          {row.requestsCount.toLocaleString()} ครั้ง
                        </div>
                        <div className="text-[11px] text-[#8b6b49]">
                          {row.lastUsedAt
                            ? `ล่าสุด ${new Date(row.lastUsedAt).toLocaleString('th-TH')}`
                            : 'ยังไม่เคยถูกเรียกใช้'}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {row.status === 'PENDING' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleApprove(row)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#e6f3d8] border border-[#4e8d32] hover:bg-[#d8ebc5] text-xs font-bold text-[#2f5414] inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                            >
                              {isBusy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              )}
                              <span>อนุมัติ & ออกคีย์</span>
                            </button>
                          )}
                          {row.status === 'ACTIVE' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRevoke(row)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#fef2cf] border border-[#dfc17a] hover:border-[#8f4f05] text-xs font-bold text-[#8f4f05] inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>ระงับ</span>
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(row)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#fbe1e1] border border-[#e09393] hover:bg-[#f7cccc] text-xs font-bold text-[#8e1b1b] inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>ลบ</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Key Directly Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2b1a0c]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#fffaf0] border-[3px] border-[#4c2e16] rounded-2xl overflow-hidden text-[#3b2614]"
            style={{ boxShadow: '6px 6px 0px #4c2e16' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#efe2ca] border-b-2 border-[#5c3d22] flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-base">
                <KeyRound className="w-4 h-4 text-[#8f4f05]" />
                <span>สร้าง API Key ใหม่พร้อมใช้งานทันที</span>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1 rounded-lg bg-[#fffaf0] border border-[#bfa27a] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-bold">
                  ชื่อโปรเจกต์ / เจ้าของคีย์ *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น Mobile App / Partner Bot"
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm focus:outline-none focus:border-[#5c3d22]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold">อีเมลติดต่อ *</label>
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="dev@example.com"
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm focus:outline-none focus:border-[#5c3d22]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold">
                  วัตถุประสงค์การใช้งาน *
                </label>
                <textarea
                  required
                  minLength={8}
                  rows={3}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="อธิบายการใช้งาน API Key นี้..."
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm focus:outline-none focus:border-[#5c3d22]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold">
                  หมายเหตุ (ไม่บังคับ)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm focus:outline-none focus:border-[#5c3d22]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="almanac-btn-cream px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="almanac-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>สร้างและออก API Key</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* One-Time Plaintext Key Reveal Modal */}
      {revealed && (
        <div
          className="fixed inset-0 z-50 bg-[#2b1a0c]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setRevealed(null)}
        >
          <div
            className="w-full max-w-lg bg-[#fffaf0] border-[3px] border-[#4c2e16] rounded-2xl overflow-hidden text-[#3b2614]"
            style={{ boxShadow: '6px 6px 0px #4c2e16' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#e6f3d8] border-b-2 border-[#4e8d32] flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-base text-[#2f5414]">
                <KeyRound className="w-5 h-5" />
                <span>ออก API Key สำเร็จ: {revealed.keyName}</span>
              </div>
              <button
                type="button"
                onClick={() => setRevealed(null)}
                className="p-1 rounded-lg bg-white border border-[#9fc478] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-xl bg-[#fef2cf] border-2 border-[#e5be63] p-3 flex items-start gap-2 text-xs font-semibold text-[#854d0e]">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{revealed.warning}</span>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#5c3d22]">
                  Header X-API-Key ของคุณ:
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2.5 rounded-xl bg-[#3b2614] text-[#f5c451] font-mono text-xs break-all select-all">
                    {revealed.plainTextKey}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopyKey(revealed.plainTextKey)}
                    className="almanac-btn-gold px-3.5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#2f5414]" />
                        <span>คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>คัดลอก</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setRevealed(null)}
                  className="almanac-btn-primary px-5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  ฉันคัดลอกเก็บไว้แล้ว
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
