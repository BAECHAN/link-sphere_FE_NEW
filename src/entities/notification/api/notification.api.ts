import { specClient } from '@/shared/api/spec-client';
import type {
  InboxNotification,
  NotificationListResponse,
  NotificationSummary,
} from '@/entities/notification/model/notification.dto';
import type { PaginationRequest } from '@/shared/types/common.type';

export const notificationApi = {
  fetchNotifications: async (payload: PaginationRequest): Promise<NotificationListResponse> => {
    const { cursor, size } = payload;

    return await specClient.get('/notifications', { query: { size, ...(cursor && { cursor }) } });
  },

  /** 확인하지 않은 수와 읽지 않은 알림(최근 100건) */
  fetchSummary: async (): Promise<NotificationSummary> => {
    return await specClient.get('/notifications/summary');
  },

  /** 이 알림과 그보다 먼저 온 알림을 모두 확인한 것으로 바꾼다. 그 뒤에 온 알림은 그대로다 */
  markSeen: async (throughId: InboxNotification['id']): Promise<void> => {
    await specClient.post('/notifications/seen', { body: { throughId } });
  },

  /** 넘긴 알림을 읽은 것으로 바꾼다. 한 번에 100개까지다 */
  markRead: async (ids: InboxNotification['id'][]): Promise<void> => {
    await specClient.post('/notifications/read', { body: { ids } });
  },
};
