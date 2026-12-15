import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 린트 규칙을 여기서 검증한다(선례: mutation-retry-rule.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { noAppImportInGenericUiRule } from '../../../scripts/lib/ui-boundary-rule.js';

// RuleTester가 케이스마다 vitest의 describe/it으로 테스트를 만든다
RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
});

ruleTester.run('no-app-import-in-generic-ui', noAppImportInGenericUiRule, {
  valid: [
    // 외부 패키지
    "import { useState } from 'react';",
    "import { X } from 'lucide-react';",
    // 공용 UI 패키지(packages/ui)의 파일과 보조 모듈
    "import { Button } from '@baechan/ui/atoms/button';",
    "import { cn } from '@baechan/ui/lib/tailwind/utils';",
    "import { toast } from '@baechan/ui/lib/toast/toast';",
    // 앱 경로(@/)와 앞글자만 같은 범위 패키지
    "import { Slot } from '@radix-ui/react-slot';",
    // 이름이 비슷한 다른 패키지는 라우터가 아니다
    "import { something } from 'react-router-like';",
    // 경로를 알 수 없는 동적 import, 다시 내보내지 않는 export
    'const module = await import(path);',
    'export const value = 1;',
    "export { Button } from '@baechan/ui/atoms/button';",
  ],
  invalid: [
    // 앱 문구
    {
      code: "import { TEXTS } from '@/shared/config/texts';",
      errors: [{ messageId: 'module', data: { source: '@/shared/config/texts' } }],
    },
    // 타입 전용 import도 본다
    {
      code: "import type { ApiError } from '@/shared/types/api.type';",
      errors: [{ messageId: 'module' }],
    },
    // 훅·스토어·유틸·상위 레이어
    {
      code: "import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';",
      errors: [{ messageId: 'module' }],
    },
    {
      code: "import { useAuthStore } from '@/shared/store/auth.store';",
      errors: [{ messageId: 'module' }],
    },
    {
      code: "import { UiTextsProvider } from '@/app/providers/UiTextsProvider';",
      errors: [{ messageId: 'module' }],
    },
    // 이름 단위로 허용하던 파일도 막는다 - 부품이 쓰던 이름은 패키지로 옮겨 갔다(3a PR 4)
    {
      code: "import { CommonUtil } from '@/shared/utils/common.util';",
      errors: [{ messageId: 'module' }],
    },
    {
      code: "import { STALE_TIME } from '@/shared/config/const';",
      errors: [{ messageId: 'module' }],
    },
    // 앱 전용 공용 부품 - src/shared/ui에는 앱 전용만 남아 범용 부품이 기대면 안 된다
    {
      code: "import { MarkdownContent } from '@/shared/ui/elements/MarkdownContent';",
      errors: [{ messageId: 'module' }],
    },
    // 라우터
    {
      code: "import { Link } from 'react-router-dom';",
      errors: [{ messageId: 'router', data: { source: 'react-router-dom' } }],
    },
    {
      code: "import type { Location } from 'react-router';",
      errors: [{ messageId: 'router' }],
    },
    { code: "import { x } from 'react-router-dom/server';", errors: [{ messageId: 'router' }] },
    // 동적 import와 다시 내보내기로 돌아가는 길
    {
      code: "const texts = await import('@/shared/config/texts');",
      errors: [{ messageId: 'module' }],
    },
    {
      code: "export { TEXTS } from '@/shared/config/texts';",
      errors: [{ messageId: 'module' }],
    },
    {
      code: "export type * from '@/shared/types/api.type';",
      errors: [{ messageId: 'module' }],
    },
    { code: "export * from 'react-router-dom';", errors: [{ messageId: 'router' }] },
    {
      code: "export { DOUBLE_CLICK_GUARD_MS } from '@/shared/config/const';",
      errors: [{ messageId: 'module' }],
    },
  ],
});
