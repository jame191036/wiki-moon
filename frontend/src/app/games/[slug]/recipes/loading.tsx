import { TablePageLoadingSkeleton } from '@/components/LoadingSkeletons';

export default function Loading() {
  return (
    <TablePageLoadingSkeleton
      label="กำลังโหลดตำราอาหาร..."
      showProgressBar
    />
  );
}
