// 확인창의 글자를 여는 코드에 직접 적지 않았는지 검사하는 ESLint 규칙(eslint.config.js의
// custom-dialog/confirm-texts-from-config). mutation-retry-rule.js와 같은 이유로 설정 파일 밖에 두고 단위 테스트로 고정한다
// (src/test/scripts/confirm-dialog-texts-rule.test.ts). 패키지는 import하지 않는다 - dependency-cruiser가 이 디렉터리
// 안까지 따라간다.

const OPEN_CONFIRM = 'openConfirm';
const TEXT_KEYS = new Set(['title', 'message', 'confirmText', 'cancelText']);

function isOpenConfirm(callee) {
  return (
    (callee.type === 'Identifier' && callee.name === OPEN_CONFIRM) ||
    (callee.type === 'MemberExpression' && callee.property.name === OPEN_CONFIRM)
  );
}

/**
 * `openConfirm({ … })`에 바로 적은 속성만 본다. 글자를 변수에 담아 펼쳐 넘기면 어디서 온 값인지 알 수 없어 보지 못한다.
 *
 * @type {import('eslint').Rule.RuleModule}
 */
export const confirmDialogTextsRule = {
  meta: {
    type: 'problem',
    docs: {
      description: '확인창의 글자는 CONFIRM_DIALOG_TEXTS에서 펼쳐 넘긴다',
    },
    messages: {
      inlineText:
        '확인창의 {{key}}를 여기에 직접 적지 마세요 - src/shared/config/confirm-dialog-texts.ts의 CONFIRM_DIALOG_TEXTS에 더하고 openConfirm({ ...CONFIRM_DIALOG_TEXTS.<이름>, onConfirm })으로 넘깁니다. Storybook의 확인창 모음이 같은 값을 읽습니다. (docs/FE-ARCHITECTURE.md §10)',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const [options] = node.arguments;

        if (!isOpenConfirm(node.callee) || options?.type !== 'ObjectExpression') {
          return;
        }

        for (const property of options.properties) {
          // 스프레드에는 key가 없다. 따옴표로 적은 이름은 value에 있다
          const key = property.key?.name ?? property.key?.value;

          if (TEXT_KEYS.has(key)) {
            context.report({ node: property, messageId: 'inlineText', data: { key } });
          }
        }
      },
    };
  },
};
