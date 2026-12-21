// Zustand 스토어에서 값을 꺼내는 모양을 지키게 하는 ESLint 규칙(eslint.config.js의 custom-zustand/group-store-selectors).
// 규칙과 정한 이유는 docs/FE-ARCHITECTURE.md §29 "한 스토어에서 두 개 이상 꺼내면 useShallow로 묶는다"에 있다.
// ui-api-rule.js와 같은 이유로 설정 파일 밖에 두고 단위 테스트로 고정한다
// (src/test/scripts/store-selector-rule.test.ts). 패키지는 import하지 않는다 - dependency-cruiser가 이 디렉터리 안까지 따라간다.

/** 스토어 훅의 이름. 이 레포의 스토어 훅은 모두 `use…Store`다 */
const STORE_HOOK_NAME = /^use[A-Z]\w*Store$/;

/** 이름은 `use…Store`지만 Zustand 스토어가 아닌 React 내장 훅 */
const NOT_STORE_HOOKS = ['useSyncExternalStore'];

const FUNCTION_TYPES = ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'];

function isStoreHookCall(node) {
  return (
    node.callee.type === 'Identifier' &&
    STORE_HOOK_NAME.test(node.callee.name) &&
    !NOT_STORE_HOOKS.includes(node.callee.name)
  );
}

/** 호출을 감싼 가장 가까운 함수(컴포넌트·훅). 함수 밖이면 파일 전체 */
function findEnclosingScope(node) {
  let current = node.parent;

  while (current.parent && !FUNCTION_TYPES.includes(current.type)) {
    current = current.parent;
  }

  return current;
}

/** `[a, b] as const`처럼 타입 표기를 두른 식이면 안쪽 식을 돌려준다 */
function unwrapTypeAnnotation(node) {
  let current = node;

  while (current?.type === 'TSAsExpression' || current?.type === 'TSSatisfiesExpression') {
    current = current.expression;
  }

  return current;
}

function isNewObjectOrArray(node) {
  const value = unwrapTypeAnnotation(node);

  return value?.type === 'ObjectExpression' || value?.type === 'ArrayExpression';
}

/** 셀렉터가 부를 때마다 새 객체·배열을 만들어 돌려주는가. `map` 등으로 만들거나 `if`·삼항식 안에서 돌려주는 것은 보지 못한다 */
function returnsNewObjectOrArray(selector) {
  if (!FUNCTION_TYPES.includes(selector.type)) {
    return false;
  }

  if (selector.body.type !== 'BlockStatement') {
    return isNewObjectOrArray(selector.body);
  }

  return selector.body.body.some(
    (statement) => statement.type === 'ReturnStatement' && isNewObjectOrArray(statement.argument)
  );
}

/**
 * 한 함수에서 같은 스토어를 두 번 이상 부르기, 셀렉터 없이 통째로 꺼내기, `useShallow` 없이 새 객체·배열을 돌려주기를 막는다.
 *
 * @type {import('eslint').Rule.RuleModule}
 */
export const groupStoreSelectorsRule = {
  meta: {
    type: 'problem',
    docs: {
      description: '한 스토어에서 두 개 이상 꺼내면 useShallow로 한 번에 묶는다',
    },
    messages: {
      repeated:
        '{{name}}을(를) 이 함수에서 {{count}}번 부릅니다. {{name}}(useShallow((state) => ({ ... }))) 한 번으로 묶습니다. (근거: docs/FE-ARCHITECTURE.md §29)',
      wholeStore:
        '{{name}}()처럼 셀렉터 없이 부르면 쓰지 않는 값이 바뀌어도 다시 그립니다. 하나면 {{name}}((state) => state.값), 두 개 이상이면 useShallow로 묶어 꺼냅니다. (근거: docs/FE-ARCHITECTURE.md §29)',
      missingShallow:
        '{{name}}의 셀렉터가 새 객체나 배열을 돌려주는데 useShallow로 감싸지 않았습니다. 화면을 그리자마자 무한 렌더 오류가 납니다. (근거: docs/FE-ARCHITECTURE.md §29)',
    },
  },
  create(context) {
    /** 함수 → 스토어 훅 이름 → 그 함수 안의 호출들 */
    const callsByScope = new Map();

    return {
      CallExpression(node) {
        if (!isStoreHookCall(node)) {
          return;
        }

        const { name } = node.callee;
        const [selector] = node.arguments;

        if (!selector) {
          context.report({ node, messageId: 'wholeStore', data: { name } });
        } else if (returnsNewObjectOrArray(selector)) {
          context.report({ node, messageId: 'missingShallow', data: { name } });
        }

        const scope = findEnclosingScope(node);
        const callsByName = callsByScope.get(scope) ?? new Map();

        callsByName.set(name, [...(callsByName.get(name) ?? []), node]);
        callsByScope.set(scope, callsByName);
      },
      'Program:exit'() {
        for (const callsByName of callsByScope.values()) {
          for (const [name, calls] of callsByName) {
            if (calls.length < 2) {
              continue;
            }

            // 묶음마다 한 번만, 두 번째 호출 자리에 알린다
            context.report({
              node: calls[1],
              messageId: 'repeated',
              data: { name, count: String(calls.length) },
            });
          }
        }
      },
    };
  },
};
