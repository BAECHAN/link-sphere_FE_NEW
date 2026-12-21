import type { components } from '@/shared/api/generated/openapi.gen';

type Schemas = components['schemas'];

// 브라우저의 전역 타입 Notification(시스템 알림)과 헷갈리지 않게 알림함의 알림은 InboxNotification으로 부른다
export type InboxNotification = Schemas['NotificationResponse'];
export type NotificationListResponse = Schemas['NotificationPageResponse'];
export type NotificationSummary = Schemas['NotificationSummaryResponse'];
