import type { Locator, Page, Route } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { holdResponse, pressAgain, recordPendingChanges } from './fixtures/pending-recorder';

/** 이 시간 안에 끝나면 아무 표시도 하지 않는다(2026-12-19 사용자 결정). 구현의 상수를 읽지 않아야 상수가 잘못 바뀐 것도 잡는다 */
const SHOW_AFTER_MS = 500;

export interface PendingDisplayCase {
  name: string;
  /** 응답을 붙잡을 쓰기 요청 */
  isTargetRequest: (url: URL, method: string) => boolean;
  respond: (route: Route) => Promise<void>;
  /** 화면을 열고 보내기 직전까지 채운다. 감싸는 요소와 누를 버튼을 돌려준다 */
  prepare: (page: Page) => Promise<{ container: Locator; submit: Locator }>;
  /** 누른 뒤 요청이 나가기까지 거칠 단계(확인 창 등) */
  afterSubmit?: (page: Page) => Promise<void>;
  /** 오래 걸릴 때 보이는 것. 흐려짐은 모든 화면에서 본다 */
  longWaitSign: 'spinner' | 'text' | null;
}

/**
 * 요청 중 표시는 0.5초 뒤에 나온다(docs/FE-ARCHITECTURE.md §12-A "버튼 안의 처리 중 표시"). 응답을 붙잡아 두고
 * "막힌 지 0.5초가 되기 전에 바뀐 프레임이 없다"를 보므로, 느린 CI에서도 결과가 같다.
 */
export function describePendingDisplay(cases: PendingDisplayCase[]) {
  for (const target of cases) {
    test(`${target.name} — 0.5초 전에는 모양이 그대로이고, 넘으면 처리 중 표시가 나온다`, async ({
      page,
    }) => {
      const { held, handle } = holdResponse(target.respond);

      await page.route(
        (url) => url.pathname.startsWith('/api/'),
        (route) =>
          target.isTargetRequest(new URL(route.request().url()), route.request().method())
            ? handle(route)
            : route.fallback()
      );

      const { container, submit } = await target.prepare(page);

      // 마우스를 먼저 올려 두어 올린 색으로 바뀌는 전환과 섞이지 않게 한다
      await submit.hover();
      const button = await submit.elementHandle();

      // 요청을 보내기 전에는 걸리지 않는다 — 걸려 있으면 이름이 비어 막힌 버튼까지 또렷해 보인다
      await expect(container.locator('[data-pending-grace="true"]')).toHaveCount(0);
      await expect(submit).not.toHaveAttribute('data-pending-grace', 'true');

      const readRecord = await recordPendingChanges(container);

      await submit.click();
      await target.afterSubmit?.(page);
      await expect.poll(() => held.count).toBe(1);

      // 표시가 나올 때까지 기다린다 — 붙잡은 응답이라 언젠가는 반드시 흐려진다
      await expect
        .poll(async () => (await readRecord()).changes.some((change) => change.kind === 'dimmed'))
        .toBe(true);

      if (target.longWaitSign) {
        const { longWaitSign } = target;

        await expect
          .poll(async () => (await readRecord()).changes.some(({ kind }) => kind === longWaitSign))
          .toBe(true);
      }

      const { changes, pendingFrames } = await readRecord();

      expect(pendingFrames).toBeGreaterThan(0);
      // 프레임마다 같은 변화가 되풀이되니 무엇이 바뀌었는지만 추린다
      expect([
        ...new Set(
          changes
            .filter(({ sincePending }) => sincePending < SHOW_AFTER_MS)
            .map(({ kind, target: changed }) => `${kind}: ${changed}`)
        ),
      ]).toEqual([]);

      // 막는 것은 늦추지 않는다 — 다시 눌러도 요청은 하나다
      expect(await button?.isDisabled()).toBe(true);
      held.release();
    });

    test(`${target.name} — 표시가 나오기 전에 다시 눌러도 요청은 한 번이다`, async ({ page }) => {
      const { held, handle } = holdResponse(target.respond);

      await page.route(
        (url) => url.pathname.startsWith('/api/'),
        (route) =>
          target.isTargetRequest(new URL(route.request().url()), route.request().method())
            ? handle(route)
            : route.fallback()
      );

      const { submit } = await target.prepare(page);

      await submit.click();
      await target.afterSubmit?.(page);
      await expect.poll(() => held.count).toBe(1);
      await pressAgain(page, submit);
      await pressAgain(page, submit);
      // 두 번째 요청이 있었다면 이미 나갔을 만큼 화면이 그려지기를 기다린다
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      );

      expect(held.count).toBe(1);
      held.release();
    });
  }
}
