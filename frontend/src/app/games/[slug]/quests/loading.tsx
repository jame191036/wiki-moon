import { CardGridLoadingSkeleton } from '@/components/LoadingSkeletons';

export default function Loading() {
  return (
    <CardGridLoadingSkeleton
      label="กำลังโหลดเควสต์ & เทศกาล..."
      showProgressBar
    />
  );
}
