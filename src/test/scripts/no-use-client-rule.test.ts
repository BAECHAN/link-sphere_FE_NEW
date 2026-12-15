import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 린트 규칙을 여기서 검증한다(선례: no-story-name-rule.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { noUseClientRule } from '../../../scripts/lib/no-use-client-rule.js';

// RuleTester가 케이스마다 vitest의 describe/it으로 테스트를 만든다
RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: { parser: tseslint.parser },
});

const oneError = [{ messageId: 'useClient' }];

ruleTester.run('no-use-client', noUseClientRule, {
  valid: [
    { name: '지시어가 없는 파일', code: `import { useState } from 'react';` },
    { name: '지시어가 아닌 문자열', code: `const directive = 'use client';` },
    { name: '주석 속 글자', code: `// 'use client'는 빌드가 붙인다\nexport const a = 1;` },
  ],
  invalid: [
    {
      name: '첫 줄 지시어',
      code: `'use client';\nexport const a = 1;`,
      errors: oneError,
    },
    {
      name: '주석 뒤에 오는 지시어',
      code: `// 설명\n"use client";\nexport const a = 1;`,
      errors: oneError,
    },
  ],
});
