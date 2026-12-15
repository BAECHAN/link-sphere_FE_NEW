// 공용 UI 패키지 소스에 'use client'를 적지 못하게 하는 ESLint 규칙(eslint.config.js의 custom-design-system/no-use-client).
// 지시어는 포장본을 만들 때 부품·Provider(.tsx)에 한꺼번에 붙인다(packages/ui/vite.config.ts의 banner). 소스에도 적으면
// 붙는 자리를 정하는 곳이 둘이 되고, .ts에 적힌 것은 서버 컴포넌트가 그 파일의 값을 읽지 못하게 만든다
// (docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5 "포장본(dist)"). 다른 규칙과 같은 이유로 설정 파일 밖에 두고 단위 테스트로
// 고정한다(src/test/scripts/no-use-client-rule.test.ts).

/** @type {import('eslint').Rule.RuleModule} */
export const noUseClientRule = {
  meta: {
    type: 'problem',
    docs: {
      description: "공용 UI 패키지 소스에 'use client' 지시어 금지",
    },
    messages: {
      useClient:
        "공용 UI 패키지 소스에는 'use client'를 적지 않습니다. 포장본을 만들 때 .tsx 파일에 자동으로 붙습니다. (근거: docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5)",
    },
  },
  create(context) {
    return {
      'Program > ExpressionStatement[directive="use client"]'(node) {
        context.report({ node, messageId: 'useClient' });
      },
    };
  },
};
