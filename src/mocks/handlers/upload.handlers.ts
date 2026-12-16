import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';

export const uploadHandlers = [
  // POST /upload/image
  http.post('/upload/image', () => {
    return MockEnvelopeUtil.json(
      {
        uploadId: '00000000-0000-4000-8000-000000000001',
        uploadUrl: 'https://mock-storage.test/upload',
      },
      201
    );
  }),

  // POST /upload/image/:uploadId/complete — 검사를 통과한 것으로 답한다
  http.post('/upload/image/{uploadId}/complete', ({ params }) => {
    return MockEnvelopeUtil.json({
      status: 'READY',
      publicUrl: `https://mock-storage.test/uploads/${String(params.uploadId)}.webp`,
    });
  }),

  // DELETE /upload/image/:uploadId
  http.delete('/upload/image/{uploadId}', () => MockEnvelopeUtil.unit()),

  // 받은 주소로의 직접 업로드 (외부 스토리지 도메인) — BE 스펙 밖이라 타입 없는 http.untyped
  http.untyped.put('https://mock-storage.test/upload', () => {
    return new Response(null, { status: 200 });
  }),
];
