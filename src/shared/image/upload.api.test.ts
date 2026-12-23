import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { uploadApi } from '@/shared/image/upload.api';
import { NetworkError } from '@/shared/types/common.type';

const file = new File(['x'], 'a.png', { type: 'image/png' });

describe('uploadApi.createImageUpload', () => {
  // 형식과 크기가 올릴 주소의 서명에 묶인다 - 실제 파일과 다르면 저장소가 거절한다
  it('파일의 형식과 크기를 보낸다', async () => {
    let body: unknown;

    server.use(
      http.post('/api/upload/image', async ({ request }) => {
        body = await request.json();

        return HttpResponse.json({
          status: 201,
          message: 'ok',
          data: { uploadId: 'id-1', uploadUrl: 'https://storage.test/incoming/id-1' },
          timestamp: '',
        });
      })
    );

    await uploadApi.createImageUpload(file);

    expect(body).toEqual({ contentType: 'image/png', size: file.size });
  });
});

describe('uploadApi.putImage', () => {
  const uploadUrl = 'https://storage.test/incoming/id-1';

  it('서명한 형식을 헤더에 실어 파일을 올린다', async () => {
    let contentType: string | null = null;

    server.use(
      http.put(uploadUrl, ({ request }) => {
        contentType = request.headers.get('Content-Type');

        return new HttpResponse(null, { status: 200 });
      })
    );

    await uploadApi.putImage(uploadUrl, file);

    expect(contentType).toBe('image/png');
  });

  it.each([
    [503, 'storageUnavailable'],
    [403, 'failed'],
  ])('저장소가 %s로 답하면 %s로 본다', async (status, reason) => {
    server.use(http.put(uploadUrl, () => new HttpResponse(null, { status })));

    await expect(uploadApi.putImage(uploadUrl, file)).rejects.toMatchObject({ reason });
  });

  it('응답을 못 받으면(연결 끊김) NetworkError를 던진다', async () => {
    server.use(http.put(uploadUrl, () => HttpResponse.error()));

    await expect(uploadApi.putImage(uploadUrl, file)).rejects.toBeInstanceOf(NetworkError);
  });
});
