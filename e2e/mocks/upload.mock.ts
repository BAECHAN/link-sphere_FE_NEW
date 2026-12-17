import type { Page } from '@playwright/test';
import { wrapResponse } from './wrap-response';

// 실제로는 다른 도메인(S3)이다. 같은 출처로 두면 CORS 응답을 흉내 내지 않아도 된다
const STORAGE_PATH = '/e2e-storage/';

export const uploadedUrl = (uploadId: string) => `https://site.test/uploads/${uploadId}.webp`;

interface UploadMockOptions {
  /** 검사에서 거절할 업로드 id와 그 code */
  rejected?: Record<string, string>;
  /** 검사 확인 응답을 늦추는 시간(ms) - 올리는 중 화면을 볼 때 쓴다 */
  checkDelayMs?: number;
}

/**
 * 이미지 올리기(주소 발급 → 저장소 PUT → 검사 확인)와 지우기. id는 주소를 받은 차례대로 upload-1, upload-2다.
 * 돌려주는 배열에 나간 요청이 "메서드 경로"로 쌓인다.
 */
export async function mockImageUpload(
  page: Page,
  { rejected = {}, checkDelayMs = 0 }: UploadMockOptions = {}
): Promise<string[]> {
  const requests: string[] = [];
  let issued = 0;

  await page.route(
    (url) => url.pathname.startsWith('/api/upload/image') || url.pathname.startsWith(STORAGE_PATH),
    async (route) => {
      const method = route.request().method();
      const { pathname } = new URL(route.request().url());

      requests.push(`${method} ${pathname}`);

      if (method === 'PUT') {
        return route.fulfill({ status: 200 });
      }

      if (method === 'DELETE') {
        return route.fulfill({ json: wrapResponse({}) });
      }

      if (!pathname.endsWith('/complete')) {
        issued += 1;
        const uploadId = `upload-${issued}`;

        return route.fulfill({
          status: 201,
          json: wrapResponse({ uploadId, uploadUrl: `${STORAGE_PATH}${uploadId}` }, 201),
        });
      }

      await new Promise((resolve) => setTimeout(resolve, checkDelayMs));
      const uploadId = pathname.split('/').at(-2) ?? '';
      const code = rejected[uploadId];

      if (code) {
        return route.fulfill({ status: 400, json: { status: 400, code, message: 'rejected' } });
      }

      return route.fulfill({
        json: wrapResponse({ status: 'READY', publicUrl: uploadedUrl(uploadId) }),
      });
    }
  );

  return requests;
}
