import type { ReactNode } from 'react';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import { KO_UI_TEXTS } from '@baechan/ui/texts/ko-ui-texts';
import { UiTextsProvider } from '@baechan/ui/texts/UiTextsProvider';

function KoUiTexts({ children }: { children: ReactNode }) {
  return <UiTextsProvider texts={KO_UI_TEXTS}>{children}</UiTextsProvider>;
}

/**
 * RTL render에 패키지의 한국어 문구 묶음(KO_UI_TEXTS)을 넘긴 문구 Provider를 씌운 것. 앱의 render(src/test/utils.tsx)가
 * 앱 문구를 넘기는 것과 같은 자리다 - 패키지 테스트는 앱 문구를 import할 수 없다. 패키지 안 테스트만 `#test/render`로
 * 가져온다(package.json의 imports, 공개 경로가 아니다). RTL 공식 안내의 custom render 방식이다
 * (https://testing-library.com/docs/react-testing-library/setup#custom-render).
 */
export function renderWithUiTexts(
  ui: ReactNode,
  options?: Omit<RenderOptions, 'wrapper'>
): RenderResult {
  return render(ui, { wrapper: KoUiTexts, ...options });
}
