import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  prefetchNotifications,
  useNotificationSummaryQuery,
} from '@/entities/notification/api/notification.queries';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { TEXTS } from '@/shared/config/texts';

const MAX_DISPLAY_COUNT = 99;

function formatUnseenCount(count: number): string {
  return count > MAX_DISPLAY_COUNT ? `${MAX_DISPLAY_COUNT}+` : String(count);
}

/** 종에 보일 숫자, 펼침 창의 열림 상태, 목록 미리 받기 */
export const useNotificationBell = () => {
  const queryClient = useQueryClient();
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

  const handlePrefetch = () => {
    prefetchNotifications(queryClient);
  };

  return { isMobile, isOpen, setIsOpen, close, handlePrefetch, unseenLabel, bellName };
};
