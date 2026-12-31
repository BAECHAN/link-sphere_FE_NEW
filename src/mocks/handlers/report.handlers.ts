import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';

export const reportHandlers = [
  // GET /report/pending (처리 전인 내 신고) — 기본은 신고한 것이 없는 상태
  http.get('/report/pending', () => {
    return MockEnvelopeUtil.json({ postIds: [], commentIds: [] });
  }),

  // POST /report (신고하기)
  http.post('/report', () => {
    return MockEnvelopeUtil.unit();
  }),
];
