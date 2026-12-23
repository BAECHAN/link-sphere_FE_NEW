import path from 'path';

import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

import { RERUN_ALL_PATHS } from './scripts/lib/rerun-all-paths.js';
import { sharedViteConfig, unitTestConfig } from './vitest.unit';

const dirname = path.resolve(__dirname);

// 대비는 테마마다 달라 밝은 테마만 보면 다크의 위반을 놓친다(2026-12-16, 다크에서만 스토리 4개 위반).
const STORYBOOK_THEMES = ['light', 'dark'] as const;

export default defineConfig({
  ...sharedViteConfig,
  test: {
    // `pnpm test:related`가 전체를 다시 도는 조건. 절대경로여야 .claude/worktrees/ 안에서도 맞는다(rerun-all-paths.js)
    forceRerunTriggers: RERUN_ALL_PATHS.map((file) => path.join(dirname, file)),
    // 이전엔 단일 프로젝트(jsdom)였다. Storybook addon-vitest로 스토리를 실제
    // 컴포넌트 테스트로 구성해 a11y 검사를 CI에서 돌리기 위해 프로젝트를
    // 나눈다(지금은 공용 UI 패키지까지 셋이다) - `pnpm test`(unit)는 기존과 동일하게 빠르게 남아있고, 브라우저를
    // 띄우는 storybook 프로젝트는 `--project=storybook`으로 명시할 때만 돈다
    // (package.json의 test:storybook 스크립트, ci.yml의 별도 스텝 참고).
    projects: [
      {
        extends: true,
        test: unitTestConfig,
      },
      // 공용 UI 패키지(packages/ui)의 단위 테스트. 앱 설정을 물려받지 않게 패키지의 설정 파일을 그대로 쓴다
      'packages/ui',
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: path.join(dirname, '.storybook'),
            storybookScript: 'pnpm storybook --ci',
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            provider: playwright({}),
            headless: true,
            instances: STORYBOOK_THEMES.map((storybookTheme) => ({
              browser: 'chromium' as const,
              name: `storybook-${storybookTheme}`,
              provide: { storybookTheme },
            })),
          },
          setupFiles: ['./.storybook/vitest.setup.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
      exclude: [
        'src/test/**',
        'packages/ui/src/test/**',
        'packages/ui/src/**/*.stories.{ts,tsx}',
        'packages/ui/src/**/*.test.{ts,tsx}',
        'src/mocks/**',
        'src/**/*.stories.{ts,tsx}',
        'src/**/*.test.{ts,tsx}',
        'src/main.tsx',
        'src/vite-env.d.ts',
        'src/shared/api/generated/**',
        'packages/ui/src/generated/**',
      ],
    },
  },
});
