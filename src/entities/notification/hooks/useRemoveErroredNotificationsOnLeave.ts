import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { notificationRemoveQueries } from '@/entities/notification/api/notification.keys';

/**
 * 알림 화면을 떠나거나 펼침 창을 닫을 때 데이터 없이 실패한 목록을 지운다. 남기면 gc(5분) 전에 다시 열었을 때 요청 없이
 * 같은 에러가 뜬다(notificationRemoveQueries.erroredList).
 */
export function useRemoveErroredNotificationsOnLeave() {
  const queryClient = useQueryClient();

  useEffect(() => {
    return () => {
      notificationRemoveQueries.erroredList(queryClient);
    };
  }, [queryClient]);
}
