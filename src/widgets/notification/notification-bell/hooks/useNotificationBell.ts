import { useState } from 'react';
import { useNotificationSummaryQuery } from '@/entities/notification/api/notification.queries';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { TEXTS } from '@/shared/config/texts';

const MAX_DISPLAY_COUNT = 99;

function formatUnseenCount(count: number): string {
  return count > MAX_DISPLAY_COUNT ? `${MAX_DISPLAY_COUNT}+` : String(count);
}

/** 종에 보일 숫자와 펼침 창의 열림 상태 */
export const useNotificationBell = () => {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const { data: summary } = useNotificationSummaryQuery({ enabled: true });

  const unseenLabel = summary?.unseenCount ? formatUnseenCount(summary.unseenCount) : null;
  const bellName = unseenLabel
    ? TEXTS.ariaLabels.notificationBellWithCount(unseenLabel)
    : TEXTS.ariaLabels.notificationBell;

  const close = () => {
    setIsOpen(false);
  };

  return { isMobile, isOpen, setIsOpen, close, unseenLabel, bellName };
};
