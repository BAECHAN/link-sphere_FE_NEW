import type { ReactNode } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotificationBell } from '@/widgets/notification/notification-bell/hooks/useNotificationBell';
import { Button } from '@baechan/ui/atoms/button';
import { Popover, PopoverContent, PopoverTrigger } from '@baechan/ui/atoms/popover';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';

/** 펼침 창이 보여 주는 최근 알림 수(2026-12-21 사용자 결정) */
const RECENT_NOTIFICATION_COUNT = 10;

interface NotificationBellProps {
  /** 펼침 창 안의 목록. 같은 레이어의 목록 위젯을 위층이 넘긴다(docs/FE-ARCHITECTURE.md §26) */
  renderNotificationList: (props: { limit: number; onOpenNotification: () => void }) => ReactNode;
}

/**
 * 상단 바의 종. 넓은 화면에서는 아래로 창을 펼쳐 보던 글을 떠나지 않고, 좁은 화면에서는 창이 화면을 거의 덮어 알림 화면으로
 * 간다(2026-12-21 사용자 결정). 로그인했을 때만 그린다.
 */
export function NotificationBell({ renderNotificationList }: NotificationBellProps) {
  const { isMobile, isOpen, setIsOpen, close, handlePrefetch, unseenLabel, bellName } =
    useNotificationBell();
  const icon = <BellIcon unseenLabel={unseenLabel} />;

  if (isMobile) {
    return (
      <Button asChild variant="ghost" size="icon" className="h-9 w-9">
        <Link
          to={ROUTES_PATHS.NOTIFICATIONS}
          aria-label={bellName}
          onMouseEnter={handlePrefetch}
          onFocus={handlePrefetch}
        >
          {icon}
        </Link>
      </Button>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          aria-label={bellName}
          onMouseEnter={handlePrefetch}
          onFocus={handlePrefetch}
        >
          {icon}
        </Button>
      </PopoverTrigger>
      {/* 높이를 고정한다 - 몇 건이 올지 받기 전에는 몰라, 내용에 맞추면 로딩 표시에서 목록으로 바뀔 때 창이 늘었다 줄어든다
          (docs/NOTIFICATION-INBOX.md §10) */}
      <PopoverContent
        align="end"
        aria-label={TEXTS.notification.pageTitle}
        className="flex h-100 w-96 flex-col overflow-hidden p-2"
      >
        <h2 className="px-3 py-2 text-section-title">{TEXTS.notification.pageTitle}</h2>
        {/* 스크롤 상자가 넘친 부분을 잘라 초점 선을 안쪽에 그린다 */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto **:-outline-offset-2">
          {renderNotificationList({ limit: RECENT_NOTIFICATION_COUNT, onOpenNotification: close })}
        </div>
        {/* 목록이 스크롤되면 잘린 줄이 바로 위에 온다 - 선으로 버튼과 가른다 */}
        <div className="-mx-2 shrink-0 border-t border-stroke-neutral-subtle px-2 pt-2">
          <Button asChild variant="ghost" size="sm" className="w-full">
            <Link to={ROUTES_PATHS.NOTIFICATIONS} onClick={close}>
              {TEXTS.notification.viewAll}
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function BellIcon({ unseenLabel }: { unseenLabel: string | null }) {
  return (
    <span className="relative inline-flex">
      <Bell className="size-5" />
      {unseenLabel && (
        // eslint-disable-next-line custom-tailwind/no-raw-title -- 아이콘 위의 작은 숫자 배지, 제목 역할 토큰 대상 아님
        <span className="absolute -top-2 left-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-bg-critical-solid px-1 text-xs leading-none font-semibold text-fg-on-critical-solid">
          {unseenLabel}
        </span>
      )}
    </span>
  );
}
