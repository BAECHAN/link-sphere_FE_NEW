import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 린트 규칙을 여기서 검증한다(선례: ui-api-rule.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { groupStoreSelectorsRule } from '../../../scripts/lib/store-selector-rule.js';

// RuleTester가 케이스마다 vitest의 describe/it으로 테스트를 만든다
RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
});

ruleTester.run('group-store-selectors', groupStoreSelectorsRule, {
  valid: [
    // 하나만 꺼내면 묶지 않는다
    'function useFoo() { const a = useAuthStore((state) => state.a); }',
    // 두 개 이상은 useShallow로 묶는다
    'function useFoo() { const { a, b } = useAuthStore(useShallow((state) => ({ a: state.a, b: state.b }))); }',
    'function useFoo() { const [a, b] = useAuthStore(useShallow((state) => [state.a, state.b])); }',
    // 서로 다른 스토어는 따로 꺼낸다
    'function useFoo() { const a = useAuthStore((state) => state.a); const b = useSidebarStore((state) => state.b); }',
    // 한 파일의 서로 다른 함수가 하나씩 꺼내는 경우
    'function useFoo() { return useAuthStore((state) => state.a); } function useBar() { return useAuthStore((state) => state.b); }',
    'const useFoo = () => useAuthStore((state) => state.a); const useBar = () => useAuthStore((state) => state.b);',
    // React 내장 훅은 이름이 Store로 끝나도 스토어가 아니다
    'function useFoo() { const a = useSyncExternalStore(subscribe, getA); const b = useSyncExternalStore(subscribe, getB); }',
    // 훅 밖에서 읽고 쓰는 방식은 이 규칙이 보지 않는다
    'function read() { const a = useAuthStore.getState().a; const b = useAuthStore.getState().b; }',
    // 이름이 스토어 훅이 아닌 호출
    'function useFoo() { const a = useStorage(); const b = useStorage(); const c = createStore(); }',
    // 스토어의 객체 하나를 그대로 꺼내는 셀렉터는 새 객체를 만들지 않는다
    'function useFoo() { const user = useAuthStore((state) => { return state.user; }); }',
    // 셀렉터를 밖에 선언해 넘기는 경우
    'function useFoo() { const a = useAuthStore(selectA); }',
  ],
  invalid: [
    // 한 줄씩 두 번
    {
      code: 'function useFoo() { const a = useAuthStore((state) => state.a); const b = useAuthStore((state) => state.b); }',
      errors: [{ messageId: 'repeated', data: { name: 'useAuthStore', count: '2' } }],
    },
    // 사이에 다른 코드가 있어도, 네 번이어도 한 묶음으로 한 번만 알린다
    {
      code: 'const useFoo = () => { const a = useAuthStore((s) => s.a); const x = useOther(); const b = useAuthStore((s) => s.b); const c = useAuthStore((s) => s.c); const d = useAuthStore((s) => s.d); };',
      errors: [{ messageId: 'repeated', data: { name: 'useAuthStore', count: '4' } }],
    },
    // 묶은 뒤에 하나를 더 꺼내는 경우
    {
      code: 'function useFoo() { const { a, b } = useAuthStore(useShallow((s) => ({ a: s.a, b: s.b }))); const c = useAuthStore((s) => s.c); }',
      errors: [{ messageId: 'repeated', data: { name: 'useAuthStore', count: '2' } }],
    },
    // 한 함수에서 스토어 두 개를 각각 두 번씩
    {
      code: 'function useFoo() { const a = useAuthStore((s) => s.a); const b = useAuthStore((s) => s.b); const c = useSidebarStore((s) => s.c); const d = useSidebarStore((s) => s.d); }',
      errors: [
        { messageId: 'repeated', data: { name: 'useAuthStore', count: '2' } },
        { messageId: 'repeated', data: { name: 'useSidebarStore', count: '2' } },
      ],
    },
    // 셀렉터 없이 통째로 꺼내는 경우
    {
      code: 'function Foo() { const { a } = useAuthStore(); return <p>{a}</p>; }',
      errors: [{ messageId: 'wholeStore', data: { name: 'useAuthStore' } }],
    },
    // useShallow 없이 새 객체·배열을 돌려주는 경우 - 화면을 그리자마자 무한 렌더 오류가 난다
    {
      code: 'function useFoo() { const { a, b } = useAuthStore((state) => ({ a: state.a, b: state.b })); }',
      errors: [{ messageId: 'missingShallow', data: { name: 'useAuthStore' } }],
    },
    {
      code: 'function useFoo() { const [a, b] = useAuthStore((state) => [state.a, state.b] as const); }',
      errors: [{ messageId: 'missingShallow', data: { name: 'useAuthStore' } }],
    },
    {
      code: 'function useFoo() { const { a } = useAuthStore((state) => { return { a: state.a }; }); }',
      errors: [{ messageId: 'missingShallow', data: { name: 'useAuthStore' } }],
    },
  ],
});
