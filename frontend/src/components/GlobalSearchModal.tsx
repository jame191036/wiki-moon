'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  CornerDownLeft,
  Loader2,
  MapPin,
  Package,
  Search,
  Trophy,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { globalSearch } from '@/lib/api';
import { emitNavigationStart } from '@/components/TopProgressBar';
import type { GlobalSearchResponse, SearchHit, SearchHitType } from '@/types/wiki';

const QUICK_SUGGESTIONS = [
  'มาเรีย',
  'คาเรน',
  'สตรอว์เบอร์รี',
  'Power Berry',
  'กล่องดนตรี',
  'ร้านดอกไม้',
  'สตูว์',
];

const GROUP_META: {
  key: keyof GlobalSearchResponse['groups'];
  type: SearchHitType;
  label: string;
  icon: typeof BookOpen;
  badgeColor: string;
}[] = [
  {
    key: 'guides',
    type: 'GUIDE',
    label: 'บทสรุปหลัก',
    icon: BookOpen,
    badgeColor: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
  },
  {
    key: 'npcs',
    type: 'NPC',
    label: 'NPC & สาวๆ ที่จีบได้',
    icon: Users,
    badgeColor: 'bg-[#fde7ee] text-[#9b2c4e] border-[#e8a8bd]',
  },
  {
    key: 'items',
    type: 'ITEM',
    label: 'ไอเทม & พืชผัก',
    icon: Package,
    badgeColor: 'bg-[#fef2cf] text-[#8f4f05] border-[#e5be63]',
  },
  {
    key: 'quests',
    type: 'QUEST',
    label: 'เควสต์ เทศกาล & Power Berry',
    icon: Trophy,
    badgeColor: 'bg-[#e3effa] text-[#214b7a] border-[#9dbfe3]',
  },
  {
    key: 'locations',
    type: 'LOCATION',
    label: 'สถานที่ & ร้านค้า',
    icon: MapPin,
    badgeColor: 'bg-[#e6f3d8] text-[#2f5414] border-[#9fc478]',
  },
  {
    key: 'recipes',
    type: 'RECIPE',
    label: 'ตำราอาหาร',
    icon: Utensils,
    badgeColor: 'bg-[#fde8d7] text-[#943d11] border-[#e3a87b]',
  },
];

export function GlobalSearchTrigger() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GlobalSearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setActiveIndex(0);
    }
  }, [open]);

  // Debounced live search
  useEffect(() => {
    const trimmed = query.trim();
    if (!open) return;
    if (!trimmed) {
      setResult(null);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await globalSearch({ q: trimmed, limit: 5 });
        if (!controller.signal.aborted) {
          setResult(res);
          setActiveIndex(0);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('ไม่สามารถเชื่อมต่อ API ค้นหาได้ในขณะนี้');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query, open]);

  const flatHits = useMemo<SearchHit[]>(() => {
    if (!result) return [];
    return GROUP_META.flatMap((g) => result.groups[g.key]);
  }, [result]);

  function navigateToHit(hit: SearchHit) {
    setOpen(false);
    emitNavigationStart();
    router.push(hit.href);
  }

  function handleKeyNavigation(e: React.KeyboardEvent) {
    if (flatHits.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatHits.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatHits.length) % flatHits.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = flatHits[activeIndex];
      if (target) navigateToHit(target);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#643e1f] border-2 border-[#4c2e16] text-[#f7e2c1] hover:bg-[#57351a] hover:text-white transition-colors text-xs sm:text-sm cursor-pointer"
        title="ค้นหารวมทุกหมวดหมู่ (Ctrl + K)"
      >
        <Search className="w-4 h-4 text-[#f5c451]" />
        <span className="hidden md:inline font-medium">ค้นหาทั้งหมด...</span>
        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[#4c2e16] text-[10px] font-mono font-bold text-[#f5c451] border border-[#8f643e]/40">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-[#2b1a0c]/65 backdrop-blur-xs flex items-start justify-center p-4 sm:pt-20"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-[#fffaf0] border-[3px] border-[#4c2e16] rounded-2xl overflow-hidden text-[#3b2614]"
            style={{ boxShadow: '6px 6px 0px #4c2e16' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 bg-[#efe2ca] border-b-2 border-[#5c3d22]">
              {loading ? (
                <Loader2 className="w-5 h-5 text-[#4e8d32] animate-spin shrink-0" />
              ) : (
                <Search className="w-5 h-5 text-[#7b4f2b] shrink-0" />
              )}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyNavigation}
                placeholder="ค้นหาบทสรุป ไอเทม NPC เควสต์ ร้านค้า หรือสูตรอาหาร (ไทย / EN)..."
                className="flex-1 bg-transparent text-sm sm:text-base font-medium text-[#3b2614] placeholder:text-[#8b6b49] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-bold text-[#765638] hover:text-[#3b2614] px-2 py-1 rounded-lg hover:bg-[#e5d4b7] cursor-pointer"
                >
                  ล้าง
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg bg-[#fffaf0] border border-[#bfa27a] text-[#5c3d22] hover:border-[#5c3d22] cursor-pointer"
                aria-label="ปิดหน้าต่างค้นหา"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[62vh] overflow-y-auto p-4 space-y-4">
              {!query.trim() ? (
                <div className="space-y-3 py-2">
                  <div className="text-xs font-bold text-[#765638]">
                    คำค้นหายอดนิยม (คลิกลองค้นหาได้ทันที):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SUGGESTIONS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="px-3 py-1.5 rounded-xl bg-[#f5ecdc] border-2 border-[#cfb289] hover:border-[#5c3d22] hover:bg-[#fef4d8] text-xs font-bold text-[#4c2e16] transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : error ? (
                <div className="text-center py-8 text-sm text-[#9b2c4e] font-semibold">
                  {error}
                </div>
              ) : result && result.total === 0 ? (
                <div className="text-center py-10 space-y-1">
                  <div className="font-bold text-sm text-[#3b2614]">
                    ไม่พบผลลัพธ์สำหรับ &ldquo;{result.query}&rdquo;
                  </div>
                  <div className="text-xs text-[#765638]">
                    ลองใช้คำสั้นลงหรือสลับค้นหาเป็นภาษาอังกฤษ เช่น Turnip, Maria, Berry
                  </div>
                </div>
              ) : result ? (
                <div className="space-y-4">
                  {GROUP_META.map((group) => {
                    const items = result.groups[group.key];
                    if (items.length === 0) return null;
                    const Icon = group.icon;

                    return (
                      <div key={group.key} className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#765638] px-1">
                          <Icon className="w-3.5 h-3.5 text-[#7b4f2b]" />
                          <span>
                            {group.label} ({items.length})
                          </span>
                        </div>
                        <div className="space-y-1">
                          {items.map((hit) => {
                            const flatIdx = flatHits.findIndex(
                              (h) => h.id === hit.id && h.type === hit.type,
                            );
                            const isSelected = flatIdx === activeIndex;

                            return (
                              <button
                                key={`${hit.type}-${hit.id}`}
                                type="button"
                                onMouseEnter={() => setActiveIndex(flatIdx)}
                                onClick={() => navigateToHit(hit)}
                                className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#fef4d8] border-[#5c3d22]'
                                    : 'bg-white border-[#e6d5ba] hover:border-[#bfa27a]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-sm text-[#3b2614] truncate">
                                    {hit.title}
                                  </div>
                                  <div className="text-xs text-[#765638] truncate mt-0.5">
                                    {hit.subtitle}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span
                                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${group.badgeColor}`}
                                  >
                                    {hit.badge}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5 text-[#8b6b49]" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Footer Shortcuts */}
            <div className="px-4 py-2.5 bg-[#f5ecdc] border-t-2 border-[#d8c19e] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#765638]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="w-3 h-3" /> Enter เพื่อเปิด
                </span>
                <span>ลูกศร ขึ้น/ลง เพื่อเลือก</span>
                <span>Esc เพื่อปิด</span>
              </div>
              {result && (
                <span className="font-bold text-[#4c2e16]">
                  พบทั้งหมด {result.total} รายการ
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
