import { LoadingMoonPill } from '@/components/LoadingSkeletons';

export default function Loading() {
  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-16">
      <div className="almanac-card-deep p-8 space-y-5">
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl almanac-shimmer" />
          <LoadingMoonPill label="กำลังเปิดหน้าเข้าสู่ระบบ..." />
        </div>
        <div className="space-y-3">
          <div className="h-10 w-full rounded-xl almanac-shimmer" />
          <div className="h-10 w-full rounded-xl almanac-shimmer" />
          <div className="h-11 w-full rounded-xl almanac-shimmer" />
        </div>
      </div>
    </div>
  );
}
