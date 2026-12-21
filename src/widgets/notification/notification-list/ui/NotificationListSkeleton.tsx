import { Skeleton } from '@baechan/ui/atoms/skeleton';

interface NotificationListSkeletonProps {
  count?: number;
}

/** NotificationItem의 여백·크기에 맞춘 골격 - 3줄까지는 펼침 창에서 스크롤 없이 다 보인다 */
export function NotificationListSkeleton({ count = 3 }: NotificationListSkeletonProps) {
  return (
    <div className="divide-y divide-stroke-neutral-subtle">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex gap-3 px-3 py-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
