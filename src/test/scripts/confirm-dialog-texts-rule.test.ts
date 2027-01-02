import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 린트 규칙을 여기서 검증한다(선례: mutation-retry-rule.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { confirmDialogTextsRule } from '../../../scripts/lib/confirm-dialog-texts-rule.js';

// RuleTester가 케이스마다 vitest의 describe/it으로 테스트를 만든다
RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

ruleTester.run('confirm-texts-from-config', confirmDialogTextsRule, {
  valid: [
    'openConfirm({ ...CONFIRM_DIALOG_TEXTS.postDelete, onConfirm: () => {} });',
    'openConfirm({ ...CONFIRM_DIALOG_TEXTS.folderDelete(folder.name), onConfirm, onCancel });',
    'openConfirm({ ...(isPrivate ? TEXTS_A : TEXTS_B), onConfirm });',
    // 알림창은 대상이 아니다
    "openAlert({ message: '저장했어요' });",
    // 다른 함수의 같은 이름 속성
    "showToast({ message: '저장했어요' });",
    'openConfirm(options);',
  ],
  invalid: [
    {
      code: 'openConfirm({ message: TEXTS.a, confirmText: TEXTS.b, onConfirm });',
      errors: [
        { messageId: 'inlineText', data: { key: 'message' } },
        { messageId: 'inlineText', data: { key: 'confirmText' } },
      ],
    },
    {
      code: 'openConfirm({ ...CONFIRM_DIALOG_TEXTS.postDelete, cancelText: TEXTS.c });',
      errors: [{ messageId: 'inlineText', data: { key: 'cancelText' } }],
    },
    {
      code: "store.openConfirm({ 'title': TEXTS.a });",
      errors: [{ messageId: 'inlineText', data: { key: 'title' } }],
    },
  ],
});
