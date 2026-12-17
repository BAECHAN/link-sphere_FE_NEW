import type { Preview } from '@storybook/react-vite';
import { useEffect } from 'react';
import '../src/app/globals.css';
import './docs.css';
import { UiTextsProvider } from '../src/app/providers/UiTextsProvider';
import { removePlay } from '../scripts/lib/story-source.js';

// 실제 앱의 다크모드 구현(src/main.tsx의 ThemeProvider attribute="class")과 동일하게
// <html>에 'dark' 클래스를 토글한다 - 토큰 CSS(packages/ui/src/styles/tokens.css)의 @custom-variant dark (&:is(.dark *))
// 가 이 클래스를 기준으로 .dark 토큰 세트를 적용하므로, 새 의존성(addon-themes 등) 없이
// 클래스 토글만으로 실제 앱과 동일한 다크모드를 재현할 수 있다.
function withTheme(Story: () => React.ReactNode, context: { globals: { theme?: string } }) {
  const theme = context.globals.theme ?? 'light';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return <Story />;
}

// 범용 공용 UI 부품은 문구 Provider 밖에서 그리면 오류를 낸다(useUiTexts) - 실제 앱(src/main.tsx)과 같은
// 문구 Provider로 모든 스토리를 감싼다.
function withUiTexts(Story: () => React.ReactNode) {
  return (
    <UiTextsProvider>
      <Story />
    </UiTextsProvider>
  );
}

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // 'error'로 두면 addon-vitest가 스토리를 테스트로 실행할 때 axe-core 위반을
    // 테스트 실패로 만든다(Storybook 공식 문서: parameters.a11y.test = 'error'로
    // 설정된 스토리에 대해 Vitest 테스트 실행 시 자동으로 진행된다). 개별 스토리가
    // 위반을 이유와 함께 'todo'로 낮추면 여기서 상속된 'error'를 덮어쓴다.
    a11y: {
      test: 'error',
    },
    // 문서의 "코드 보기"에는 부품을 쓰는 법만 보인다
    docs: {
      source: {
        transform: removePlay,
      },
    },
    // 루트 그룹을 FSD 레이어 순서(하위 → 상위)로 고정한다. 없으면 import 순서를 따라
    // 레이어와 무관하게 섞인다. 제목 규칙은 docs/FE-ARCHITECTURE.md §18 참고.
    options: {
      storySort: {
        order: ['시작하기', 'Shared', 'Entities', 'Features', 'Widgets', 'Pages'],
      },
    },
  },
  globalTypes: {
    theme: {
      description: '다크모드 토글',
      defaultValue: 'light',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'light', icon: 'sun', title: 'Light' },
          { value: 'dark', icon: 'moon', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [withTheme, withUiTexts],
};

export default preview;
