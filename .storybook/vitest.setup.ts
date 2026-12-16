import { setProjectAnnotations } from '@storybook/react-vite';
import { afterEach, expect, inject } from 'vitest';
import * as a11yAddonAnnotations from '@storybook/addon-a11y/preview';

import * as previewAnnotations from './preview';

declare module 'vitest' {
  interface ProvidedContext {
    storybookTheme: 'light' | 'dark';
  }
}

// vitest.config.ts가 스토리 전체를 밝은 테마와 다크 테마로 한 번씩 돌리며 넘기는 값이다.
const theme = inject('storybookTheme');

// addon-vitest가 이 setup 파일을 불러와 각 스토리를 실제 컴포넌트 테스트로 구성한다.
// a11y addon의 annotations를 먼저 등록해야 각 스토리 테스트 실행 시 axe-core 검사가
// 함께 돈다 - preview.tsx의 데코레이터(다크모드 토글)는 그 뒤에 이어붙여 순서를 지킨다.
setProjectAnnotations([a11yAddonAnnotations, previewAnnotations, { initialGlobals: { theme } }]);

// 테마가 넘어가지 않으면 다크 실행도 밝은 테마로 돌아 조용히 통과한다 - 실제로 그 테마로 그렸는지 스토리마다 확인한다.
afterEach(() => {
  expect(document.documentElement.classList.contains('dark')).toBe(theme === 'dark');
});
