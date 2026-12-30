export function LoadingMoonPill({
  label = 'กำลังโหลดข้อมูล...',
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#fffaf0] border-2 border-[#5c3d22] shadow-[2px_2px_0px_#5c3d22] shrink-0"
    >
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <g className="moon-orbit-spin">
          <circle
            cx="12"
            cy="12"
            r="9.5"
            stroke="#4e8d32"
            strokeWidth="2.2"
            strokeDasharray="16 14"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M15.8 13.1A5.2 5.2 0 1 1 10.9 8.2a4 4 0 0 0 4.9 4.9z"
          fill="#d99416"
        />
      </svg>
      <span className="text-xs font-bold text-[#3b2614]">{label}</span>
    </div>
  );
}

export function GameSubNavSkeleton() {
  const widths = ['w-32', 'w-28', 'w-28', 'w-28', 'w-28', 'w-32', 'w-28', 'w-28'];
  return (
    <div className="sticky top-[62px] z-30 border-b-2 border-[#5c3d22] bg-[#efe2ca]/95 backdrop-blur-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-hidden">
        {widths.map((w, idx) => (
          <div
            key={idx}
            className={`h-8 ${w} rounded-xl border border-[#cfb289] almanac-shimmer shrink-0`}
          />
        ))}
      </div>
    </div>
  );
}

function PageHeaderSkeleton({ label }: { label: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-2xl border-2 border-[#c9b08a] almanac-shimmer shrink-0" />
        <div className="space-y-2 pt-0.5">
          <div className="h-7 w-60 sm:w-80 rounded-lg almanac-shimmer" />
          <div className="h-4 w-72 sm:w-96 max-w-full rounded-md almanac-shimmer" />
        </div>
      </div>
      <LoadingMoonPill label={label} />
    </div>
  );
}

export function HomeLoadingSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Hero Banner Card */}
      <div className="almanac-card-deep p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="h-7 w-52 rounded-full almanac-shimmer" />
          <LoadingMoonPill label="กำลังเปิดชั้นหนังสือเกม..." />
        </div>
        <div className="space-y-2.5 max-w-2xl">
          <div className="h-9 w-full sm:w-4/5 rounded-xl almanac-shimmer" />
          <div className="h-4 w-full rounded-md almanac-shimmer" />
          <div className="h-4 w-3/4 rounded-md almanac-shimmer" />
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <div className="h-11 w-44 rounded-xl border-2 border-[#c9b08a] almanac-shimmer" />
          <div className="h-11 w-40 rounded-xl border-2 border-[#c9b08a] almanac-shimmer" />
        </div>
      </div>

      {/* Bookshelf Section */}
      <div className="space-y-4">
        <div className="h-7 w-48 rounded-lg almanac-shimmer" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[0, 1].map((idx) => (
            <div key={idx} className="almanac-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2 flex-1">
                  <div className="h-6 w-48 rounded-lg almanac-shimmer" />
                  <div className="h-4 w-64 max-w-full rounded-md almanac-shimmer" />
                </div>
                <div className="h-7 w-24 rounded-full almanac-shimmer" />
              </div>
              <div className="space-y-2">
                <div className="h-3.5 w-full rounded almanac-shimmer" />
                <div className="h-3.5 w-5/6 rounded almanac-shimmer" />
              </div>
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="h-14 rounded-xl almanac-shimmer" />
                <div className="h-14 rounded-xl almanac-shimmer" />
                <div className="h-14 rounded-xl almanac-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GameOverviewLoadingSkeleton() {
  return (
    <div>
      <GameSubNavSkeleton />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Game Hero */}
        <div className="almanac-card-deep p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2.5 flex-1">
              <div className="h-6 w-40 rounded-full almanac-shimmer" />
              <div className="h-9 w-72 sm:w-96 max-w-full rounded-xl almanac-shimmer" />
              <div className="h-4 w-full max-w-2xl rounded-md almanac-shimmer" />
            </div>
            <LoadingMoonPill label="กำลังโหลดสารบัญคู่มือ..." />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-20 rounded-xl border border-[#d8c19e] almanac-shimmer"
              />
            ))}
          </div>
        </div>

        {/* 12-Chapter Guide Grid */}
        <div className="space-y-4">
          <div className="h-7 w-56 rounded-lg almanac-shimmer" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="almanac-card p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl almanac-shimmer shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 w-3/4 rounded almanac-shimmer" />
                    <div className="h-3 w-1/2 rounded almanac-shimmer" />
                  </div>
                </div>
                <div className="h-3.5 w-full rounded almanac-shimmer" />
                <div className="h-3.5 w-5/6 rounded almanac-shimmer" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function GuideDetailLoadingSkeleton() {
  return (
    <div>
      <GameSubNavSkeleton />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left TOC Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-3">
            <div className="almanac-card p-4 space-y-2.5">
              <div className="h-5 w-32 rounded almanac-shimmer mb-3" />
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="h-8 w-full rounded-lg almanac-shimmer" />
              ))}
            </div>
          </aside>

          {/* Main Prose Card */}
          <article className="lg:col-span-8 xl:col-span-9 space-y-6">
            <div className="almanac-card-deep p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b-2 border-[#e3d2b6]">
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-28 rounded-full almanac-shimmer" />
                  <div className="h-8 w-3/4 rounded-lg almanac-shimmer" />
                  <div className="h-4 w-full max-w-lg rounded almanac-shimmer" />
                </div>
                <LoadingMoonPill label="กำลังเปิดบทสรุป..." />
              </div>
              <div className="space-y-3">
                <div className="h-4 w-full rounded almanac-shimmer" />
                <div className="h-4 w-11/12 rounded almanac-shimmer" />
                <div className="h-4 w-4/5 rounded almanac-shimmer" />
              </div>
              <div className="h-36 w-full rounded-xl border border-[#d8c19e] almanac-shimmer" />
              <div className="space-y-3">
                <div className="h-5 w-52 rounded almanac-shimmer" />
                <div className="h-4 w-full rounded almanac-shimmer" />
                <div className="h-4 w-5/6 rounded almanac-shimmer" />
                <div className="h-4 w-3/4 rounded almanac-shimmer" />
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}

export function CalendarLoadingSkeleton() {
  return (
    <div>
      <GameSubNavSkeleton />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        <PageHeaderSkeleton label="กำลังโหลดปฏิทิน 4 ฤดู..." />

        {/* Companion Mode Bar Skeleton */}
        <div className="almanac-card p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl almanac-shimmer" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-32 rounded almanac-shimmer" />
                <div className="h-5 w-48 rounded almanac-shimmer" />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="h-9 w-24 rounded-xl almanac-shimmer" />
              <div className="h-9 w-28 rounded-xl almanac-shimmer" />
              <div className="h-9 w-36 rounded-xl almanac-shimmer" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="h-16 rounded-xl almanac-shimmer" />
            <div className="h-16 rounded-xl almanac-shimmer" />
            <div className="h-16 rounded-xl almanac-shimmer" />
          </div>
        </div>

        {/* Year + 4 Season Tabs */}
        <div className="almanac-card p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-8 w-24 rounded-xl almanac-shimmer" />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-xl almanac-shimmer" />
            ))}
          </div>
        </div>

        {/* 7-Column Calendar Grid + Right Sidebar */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8 almanac-card p-4 space-y-3">
            <div className="h-8 w-56 rounded-lg almanac-shimmer" />
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 28 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 sm:h-24 rounded-xl border border-[#e3d2b6] almanac-shimmer"
                />
              ))}
            </div>
          </div>
          <div className="xl:col-span-4 almanac-card p-5 space-y-4">
            <div className="h-6 w-40 rounded-lg almanac-shimmer" />
            <div className="h-24 w-full rounded-xl almanac-shimmer" />
            <div className="h-28 w-full rounded-xl almanac-shimmer" />
            <div className="h-32 w-full rounded-xl almanac-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TablePageLoadingSkeleton({
  label = 'กำลังโหลดตารางข้อมูล...',
  showProgressBar = false,
}: {
  label?: string;
  showProgressBar?: boolean;
}) {
  return (
    <div>
      <GameSubNavSkeleton />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <PageHeaderSkeleton label={label} />

        {/* Filter / Search Bar */}
        <div className="almanac-card p-4 sm:p-5 space-y-3.5 mb-5">
          {showProgressBar && (
            <div className="space-y-2">
              <div className="h-12 w-full rounded-xl almanac-shimmer" />
              <div className="h-3 w-full rounded-full almanac-shimmer" />
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-8 w-20 rounded-xl almanac-shimmer" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-8 h-10 rounded-xl almanac-shimmer" />
            <div className="md:col-span-4 h-10 rounded-xl almanac-shimmer" />
          </div>
        </div>

        {/* Almanac Table Skeleton */}
        <div className="almanac-card overflow-hidden">
          <div className="bg-[#efe2ca] px-4 py-3.5 border-b-2 border-[#5c3d22] flex items-center gap-6">
            <div className="h-4 w-36 rounded bg-[#d7be98]" />
            <div className="h-4 w-24 rounded bg-[#d7be98]" />
            <div className="h-4 w-24 rounded bg-[#d7be98] hidden sm:block" />
            <div className="h-4 w-32 rounded bg-[#d7be98] hidden md:block ml-auto" />
          </div>
          <div className="divide-y divide-[#e3d2b6]">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className={`px-4 py-3.5 flex items-center gap-4 ${
                  idx % 2 === 0 ? 'bg-[#fffaf0]' : 'bg-[#faf3e4]/75'
                }`}
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="h-4 w-44 max-w-full rounded almanac-shimmer" />
                  <div className="h-3 w-28 rounded almanac-shimmer" />
                </div>
                <div className="h-6 w-24 rounded-full almanac-shimmer hidden sm:block" />
                <div className="h-6 w-20 rounded-full almanac-shimmer hidden md:block" />
                <div className="h-4 w-32 rounded almanac-shimmer hidden lg:block" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardGridLoadingSkeleton({
  label = 'กำลังโหลดข้อมูล...',
  showProgressBar = false,
}: {
  label?: string;
  showProgressBar?: boolean;
}) {
  return (
    <div>
      <GameSubNavSkeleton />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <PageHeaderSkeleton label={label} />

        {/* Filter Bar */}
        <div className="almanac-card p-4 sm:p-5 space-y-3.5 mb-5">
          {showProgressBar && (
            <div className="h-3 w-full rounded-full almanac-shimmer" />
          )}
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-8 w-24 rounded-xl almanac-shimmer" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-8 h-10 rounded-xl almanac-shimmer" />
            <div className="md:col-span-4 h-10 rounded-xl almanac-shimmer" />
          </div>
        </div>

        {/* 2-Column Almanac Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="almanac-card p-5 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl border-2 border-[#c9b08a] almanac-shimmer shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-40 rounded almanac-shimmer" />
                  <div className="flex gap-2">
                    <div className="h-5 w-24 rounded-full almanac-shimmer" />
                    <div className="h-5 w-20 rounded-full almanac-shimmer" />
                  </div>
                  <div className="h-3.5 w-full rounded almanac-shimmer" />
                  <div className="h-3.5 w-3/4 rounded almanac-shimmer" />
                </div>
              </div>
              <div className="pt-3 border-t-2 border-dashed border-[#e3d2b6] flex gap-2">
                <div className="h-6 w-24 rounded-lg almanac-shimmer" />
                <div className="h-6 w-28 rounded-lg almanac-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function NpcDetailLoadingSkeleton() {
  return (
    <div>
      <GameSubNavSkeleton />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-44 rounded almanac-shimmer" />
          <LoadingMoonPill label="กำลังโหลดประวัติ NPC..." />
        </div>

        {/* Hero Profile Card */}
        <div className="almanac-card-deep p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6">
          <div className="w-20 h-20 rounded-2xl border-2 border-[#c9b08a] almanac-shimmer shrink-0" />
          <div className="flex-1 space-y-3 w-full">
            <div className="h-8 w-56 rounded-lg almanac-shimmer" />
            <div className="flex flex-wrap gap-2">
              <div className="h-6 w-28 rounded-full almanac-shimmer" />
              <div className="h-6 w-32 rounded-full almanac-shimmer" />
              <div className="h-6 w-36 rounded-full almanac-shimmer" />
            </div>
            <div className="h-4 w-full rounded almanac-shimmer" />
            <div className="h-4 w-4/5 rounded almanac-shimmer" />
          </div>
        </div>

        {/* Schedule + Gift Preferences */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="almanac-card p-6 space-y-3">
            <div className="h-6 w-40 rounded almanac-shimmer" />
            <div className="h-16 w-full rounded-xl almanac-shimmer" />
            <div className="h-16 w-full rounded-xl almanac-shimmer" />
          </div>
          <div className="almanac-card p-6 space-y-3">
            <div className="h-6 w-48 rounded almanac-shimmer" />
            <div className="h-14 w-full rounded-xl almanac-shimmer" />
            <div className="h-14 w-full rounded-xl almanac-shimmer" />
            <div className="h-14 w-full rounded-xl almanac-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}
