import { LoadingMoonPill } from '@/components/LoadingSkeletons';

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="almanac-card-deep p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl almanac-shimmer" />
          <div className="space-y-1.5">
            <div className="h-6 w-48 rounded-lg almanac-shimmer" />
            <div className="h-3.5 w-64 rounded almanac-shimmer" />
          </div>
        </div>
        <LoadingMoonPill label="กำลังเปิดแผงควบคุมแอดมิน..." />
      </div>
      <div className="almanac-card p-4 flex flex-wrap gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-9 w-24 rounded-xl almanac-shimmer" />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="almanac-card p-5 h-24 almanac-shimmer" />
        ))}
      </div>
    </div>
  );
}
