'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminUploadImage } from '@/lib/admin-api';

interface AdminImageUploadFieldProps {
  label: string;
  folder: 'games' | 'npcs' | 'items' | 'quests' | 'general';
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

export function AdminImageUploadField({
  label,
  folder,
  value,
  onChange,
  placeholder = 'วางลิงก์รูปภาพ หรือกดปุ่มอัปโหลดไฟล์ (PNG / JPG / WEBP <= 5MB)',
}: AdminImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [providerHint, setProviderHint] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setProviderHint(null);
    setUploading(true);
    try {
      const uploaded = await adminUploadImage(file, folder);
      onChange(uploaded.url);
      setProviderHint(
        uploaded.provider === 'supabase'
          ? 'อัปโหลดขึ้น Supabase Storage สำเร็จ'
          : 'บันทึกใน Local Storage (/uploads) สำเร็จ',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'อัปโหลดรูปภาพไม่สำเร็จ');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-[#3b2614]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="almanac-btn-gold px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>กำลังอัปโหลด...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>อัปโหลดรูป</span>
            </>
          )}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setProviderHint(null);
            }}
            className="px-2.5 py-2 rounded-xl border-2 border-[#e09393] bg-[#fbe1e1] text-[#8e1b1b] hover:bg-[#f7cccc] cursor-pointer inline-flex items-center justify-center"
            title="ลบรูปภาพ"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {error && (
        <div className="text-[11px] font-semibold text-[#8e1b1b] inline-flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {providerHint && !error && (
        <div className="text-[11px] font-semibold text-[#2f5414]">
          {providerHint}
        </div>
      )}

      {value && (
        <div className="mt-1.5 inline-flex items-center gap-3 p-2 rounded-xl bg-[#f5ecdc] border border-[#cfb289]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="ตัวอย่างรูปภาพ"
            className="w-16 h-16 object-cover rounded-lg border border-[#bfa27a] bg-white"
          />
          <div className="text-[11px] text-[#765638] flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5 text-[#4e8d32]" />
            <span className="max-w-[240px] truncate">{value}</span>
          </div>
        </div>
      )}
    </div>
  );
}
