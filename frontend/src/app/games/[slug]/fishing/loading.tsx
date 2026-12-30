import { CardGridLoadingSkeleton } from '@/components/LoadingSkeletons';

export default function Loading() {
  return (
    <CardGridLoadingSkeleton
      label="กำลังโหลดคู่มือตกปลา & รายชื่อปลา..."
      showProgressBar
    />
  );
}
