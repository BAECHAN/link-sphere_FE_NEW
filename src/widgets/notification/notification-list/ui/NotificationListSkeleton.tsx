import { Skeleton } from '@baechan/ui/atoms/skeleton';

interface NotificationListSkeletonProps {
  count?: number;
}

/** NotificationItem의 여백·크기에 맞춘 골격 - 로딩이 끝났을 때 자리가 튀지 않게 한다 */
export function NotificationListSkeleton({ count = 5 }: NotificationListSkeletonProps) {
  return (
    <div className="divide-y divide-stroke-neutral-subtle">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex gap-3 px-3 py-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2 py-0.5">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
