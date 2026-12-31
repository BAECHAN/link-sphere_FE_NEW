import type { Page } from '@playwright/test';
import type { Appeal } from '@/entities/appeal/model/appeal.dto';
import type { PendingReports } from '@/entities/report/model/report.dto';
import { mockEmptyNotificationSummary } from '@/mocks/fixtures/notification.fixtures';
import { ENDPOINTS } from './endpoints';
import { isApiPath } from './route-match';
import { wrapResponse } from './wrap-response';

/**
 * 모든 /api 요청을 막는 안전망. beforeEach에서 가장 먼저 등록한다 — Playwright route는
 * 나중에 등록한 핸들러가 먼저 실행되므로(LIFO, playwright docs class-route.md:
 * "they run in the order opposite to their registration"), 이후 등록하는 구체적인
 * mock*이 이 캐치올을 덮어쓴다. 어떤 요청도 안 덮이면 abort로 즉시 실패해 모킹 누락을
 * 조용히 통과시키지 않는다 — 안 덮인 요청이 dev 프록시 target(vite.config.ts의 server.proxy,
 * VITE_API_BASE_URL)으로 조용히 흘러가지 않게 한다. e2e(--mode test)에서는 .env.test 값이
 * 로컬 .env의 운영 API 주소를 덮어써 2차로 막는다.
 *
 * pathname 접두사로만 판단한다(glob이 아니라 predicate 함수) — glob 문자열
 * `**\/api/**`는 Vite 자체 모듈 경로(예: .../entities/post/api/post.keys.ts)의
 * '/api/'까지 부분 매칭해 모듈 로딩 자체를 막아버렸다(2026-09-10 실측, route-match.ts
 * 참고).
 *
 * 알림 요약(GET /notifications/summary)만 온 알림이 없는 응답을 기본으로 준다 — 로그인한 화면이면 상단 종이 늘
 * 부르는 요청이라, 스펙마다 적게 하면 알림과 상관없는 파일이 모두 바뀐다. 알림을 보는 스펙은 notification.mock.ts로
 * 덮어쓴다. 다시 봐 달라고 한 상태(GET /appeal)도 보낼 수 있는 것이 없는 응답을 준다 - 숨긴 글이나 댓글이 화면에 있으면
 * 부른다. 상태를 보는 스펙은 appeal.mock.ts로 덮어쓴다. 처리 전인 내 신고(GET /report/pending)도 없는 응답을 준다 - 남의
 * 글이나 댓글의 메뉴를 열면 부른다. 신고를 보는 스펙은 report.mock.ts로 덮어쓴다.
 */
export async function installCatchAll(page: Page): Promise<void> {
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => route.abort()
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.notification.summary),
    (route) => route.fulfill({ json: wrapResponse(mockEmptyNotificationSummary) })
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.appeal),
    (route) =>
      route.request().method() === 'GET'
        ? route.fulfill({ json: wrapResponse<Appeal[]>([]) })
        : route.fallback()
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.report.pending),
    (route) =>
      route.fulfill({ json: wrapResponse<PendingReports>({ postIds: [], commentIds: [] }) })
  );
}
