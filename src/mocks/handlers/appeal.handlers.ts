import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';

export const appealHandlers = [
  // GET /appeal (숨겨져 있는 내 글·댓글) — 기본은 숨긴 것이 없는 상태
  http.get('/appeal', () => {
    return MockEnvelopeUtil.json([]);
  }),

  // POST /appeal (다시 봐 달라고 하기)
  http.post('/appeal', () => {
    return MockEnvelopeUtil.unit();
  }),
];
