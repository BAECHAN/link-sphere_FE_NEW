import {
  mockEmptyNotificationSummary,
  mockNotificationListResponse,
} from '@/mocks/fixtures/notification.fixtures';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';

export const notificationHandlers = [
  // GET /notifications (알림 목록)
  http.get('/notifications', () => {
    return MockEnvelopeUtil.json(mockNotificationListResponse);
  }),

  // GET /notifications/summary (확인 안 한 수와 안 읽은 알림) — 로그인한 화면이면 늘 부른다. 기본은 온 알림이 없는 상태
  http.get('/notifications/summary', () => {
    return MockEnvelopeUtil.json(mockEmptyNotificationSummary);
  }),

  // POST /notifications/seen (확인 처리)
  http.post('/notifications/seen', () => {
    return MockEnvelopeUtil.unit();
  }),

  // POST /notifications/read (읽음 처리)
  http.post('/notifications/read', () => {
    return MockEnvelopeUtil.unit();
  }),
];
