import type { Locator, Page, Route } from '@playwright/test';

/**
 * 막힌 뒤 한 프레임에서 본 것 — sincePending은 그 요소가 마지막으로 안 막혀 있던 프레임부터 잰 시간(ms)이다. 막힌 걸 처음
 * 본 프레임부터 재면 프레임이 늦을 때 실제보다 짧아져, 제때 나온 표시를 이르다고 판정한다.
 */
export interface PendingChange {
  kind: 'dimmed' | 'cursor' | 'text' | 'spinner';
  target: string;
  sincePending: number;
}

/**
 * container 안의 버튼·입력칸이 요청 중에 막힌 뒤 모양이 언제 바뀌는지 프레임마다 적는다. 흐려짐은 한두 프레임만 스쳐
 * toHaveCSS 같은 되묻는 단언으로는 놓친다. 이미 막혀 있던 요소는 비교할 처음 모습이 없어 세지 않는다.
 */
export async function recordPendingChanges(container: Locator) {
  const recorder = await container.evaluateHandle((root) => {
    const before = new Map<
      Element,
      { text: string; cursor: string; pointerEvents: string; opacity: number; at: number }
    >();
    const changes: PendingChange[] = [];
    const result = { changes, pendingFrames: 0 };

    const isOff = (el: Element) => el.matches(':disabled, [data-disabled]');
    // 폴더를 고르면 개수가 응답보다 먼저 올라간다(낙관적 갱신) — 처리 중 표시가 아니라 숫자는 뺀다
    const textOf = (el: Element) => (el.textContent ?? '').replace(/\d+/g, '');
    const nameOf = (el: Element) =>
      before.get(el)?.text || el.getAttribute('name') || el.tagName.toLowerCase();

    const record = () => {
      const now = performance.now();
      const elements = Array.from(
        root.querySelectorAll('button, input:not([type="file"]), textarea')
      );

      for (const el of elements) {
        if (!isOff(el)) {
          before.set(el, {
            text: textOf(el),
            cursor: getComputedStyle(el).cursor,
            pointerEvents: getComputedStyle(el).pointerEvents,
            opacity: Number(getComputedStyle(el).opacity),
            at: now,
          });
          continue;
        }

        const initial = before.get(el);

        if (!initial) {
          continue;
        }

        result.pendingFrames += 1;

        const add = (kind: PendingChange['kind'], target = nameOf(el)) =>
          changes.push({ kind, target, sincePending: now - initial.at });
        const style = getComputedStyle(el);

        if (Number(style.opacity) < initial.opacity) {
          add('dimmed');
        }

        // pointer-events가 꺼지면 올려 둔 색이 풀리고 감싼 요소(TooltipWrapper)의 금지 커서가 보인다
        if (style.cursor !== initial.cursor || style.pointerEvents !== initial.pointerEvents) {
          add('cursor');
        }

        if (el.querySelector('.animate-spin')) {
          add('spinner');
        } else if (textOf(el) !== initial.text) {
          add('text');
        }

        // 체크박스 옆 이름표는 막히지 않지만 함께 흐려진다(peer-disabled)
        const label = el.nextElementSibling?.matches('label') ? el.nextElementSibling : null;

        if (label && Number(getComputedStyle(label).opacity) < 1) {
          add('dimmed', `label:${label.textContent}`);
        }
      }

      requestAnimationFrame(record);
    };

    record();

    return result;
  });

  return () => recorder.evaluate((result) => result);
}

/** 응답을 붙잡아 두는 라우트 처리기. count로 같은 요청이 몇 번 왔는지 센다 */
export function holdResponse(respond: (route: Route) => Promise<void>) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const held = { count: 0, release };

  const handle = async (route: Route) => {
    held.count += 1;
    await gate;
    await respond(route);
  };

  return { held, handle };
}

/** 이미 막힌 버튼 자리를 실제 마우스로 다시 누르고 Enter도 친다 — locator.click은 막힌 버튼을 기다려 버린다 */
export async function pressAgain(page: Page, button: Locator) {
  const box = await button.boundingBox();

  if (!box) {
    throw new Error('다시 누를 버튼이 화면에 없다');
  }

  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.keyboard.press('Enter');
}
