import { LoadingMoonPill } from '@/components/LoadingSkeletons';

export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="almanac-card-deep p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl almanac-shimmer shrink-0" />
          <div className="space-y-2">
            <div className="h-7 w-64 rounded-lg almanac-shimmer" />
            <div className="h-4 w-80 max-w-full rounded almanac-shimmer" />
          </div>
        </div>
        <LoadingMoonPill label="กำลังเปิดหน้าขอ API Key..." />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="almanac-card p-5 h-24 almanac-shimmer" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 almanac-card p-6 h-80 almanac-shimmer" />
        <div className="lg:col-span-5 almanac-card p-6 h-80 almanac-shimmer" />
      </div>
    </div>
  );
}
