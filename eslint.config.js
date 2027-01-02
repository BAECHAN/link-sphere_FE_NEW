import js from '@eslint/js';
import stylisticPlugin from '@stylistic/eslint-plugin';
import { defaultConditionNames } from 'eslint-import-resolver-typescript';
import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';
import jsxA11yPlugin from 'eslint-plugin-jsx-a11y';
import unicornPlugin from 'eslint-plugin-unicorn';
import prettierConfig from 'eslint-config-prettier';
import prettierPlugin from 'eslint-plugin-prettier';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import vitestPlugin from '@vitest/eslint-plugin';
import playwrightPlugin from 'eslint-plugin-playwright';
import storybookPlugin from 'eslint-plugin-storybook';
import { confirmDialogTextsRule } from './scripts/lib/confirm-dialog-texts-rule.js';
import { mutationRetryRule } from './scripts/lib/mutation-retry-rule.js';
import { noIndexFileRule, noValueReExportRule } from './scripts/lib/no-barrel-rules.js';
import { noLiteralA11yNameRule } from './scripts/lib/no-literal-a11y-name-rule.js';
import { noLiteralJsxTextRule } from './scripts/lib/no-literal-jsx-text-rule.js';
import { noLegacyColorRule } from './scripts/lib/no-legacy-color-rule.js';
import { noRawColorRule } from './scripts/lib/no-raw-color-rule.js';
import { noRawMotionRule } from './scripts/lib/no-raw-motion-rule.js';
import { noRawShadowRule } from './scripts/lib/no-raw-shadow-rule.js';
import { noStoryNameRule } from './scripts/lib/no-story-name-rule.js';
import { noUseClientRule } from './scripts/lib/no-use-client-rule.js';
import { scopeMutationAuthEpochRule } from './scripts/lib/scope-mutation-auth-epoch-rule.js';
import { semanticColorKindRule } from './scripts/lib/semantic-color-kind-rule.js';
import { groupStoreSelectorsRule } from './scripts/lib/store-selector-rule.js';
import { classNameLastRule, cvaVariantKeysRule } from './scripts/lib/ui-api-rule.js';
import { APP_ONLY_UI_FILES, noAppImportInGenericUiRule } from './scripts/lib/ui-boundary-rule.js';

// 파일명 약어 허용 목록
// PascalCase 규칙에서 예외로 처리할 약어들
const ALLOWED_ACRONYMS = ['UI']; // UI: User Interface

// 빈 줄 규칙(@stylistic/padding-line-between-statements)이 앞뒤를 띄우는 제어문
const CONTROL_BLOCKS = ['if', 'for', 'while', 'do', 'switch', 'try'];

// date.util.ts(dayjs 구현 자체)와 테스트 파일에는 날짜 규칙을 적용하지 않는다 — ESLint
// flat config는 같은 rule key가 겹치는 files에 다시 나오면 배열을 병합하지 않고 통째로
// 덮어쓰므로, getState·클래스 컴포넌트 금지까지 같이 사라지지 않도록 공통 규칙을 상수로
// 빼서 두 블록에서 재사용한다.
const RESTRICTED_SYNTAX_COMMON = [
  // [금지] Zustand getState() 직접 호출
  // 이유: getState()는 상태 변경을 구독하지 않아 값이 바뀌어도 UI가 리렌더링되지 않음
  // 화살표 함수 컴포넌트/훅(`const useFoo = () => {...}`)도 잡도록 두 갈래로 나눴다 —
  // ArrowFunctionExpression은 ESTree상 `id`가 항상 null이라 원래 있던
  // `[id.name=...]` 단일 조건으로는 절대 매칭되지 않았다(2026-09-09 문서-코드 정합성
  // 감사 중 발견, 사각지대를 실제로 통과하는 위반은 없었음 — 예방 목적으로 승격).
  {
    selector:
      ':matches(:matches(FunctionDeclaration, FunctionExpression)[id.name=/^use|^[A-Z]/], VariableDeclarator[id.name=/^use|^[A-Z]/] > ArrowFunctionExpression) CallExpression[callee.property.name="getState"]',
    message:
      'getState() 대신 useStore((state) => state.value) Selector 패턴을 사용하세요. getState()는 상태 변경을 구독하지 않아 리렌더링되지 않습니다.',
  },
  // [금지] 클래스 컴포넌트 (extends Component)
  // 이유: Hooks 사용 불가, 로직 재사용 어려움(HOC/render props 필요), 번들 크기 증가, 테스트 복잡도 상승
  {
    selector: 'ClassDeclaration[superClass.name=/^(Pure)?Component$/]',
    message:
      '클래스 컴포넌트는 사용할 수 없습니다. 함수형 컴포넌트를 사용하세요. (Hooks 호환성, 코드 재사용성, 번들 크기 최적화)',
  },
  // [금지] 클래스 컴포넌트 (extends React.Component)
  {
    selector: 'ClassDeclaration[superClass.property.name=/^(Pure)?Component$/]',
    message:
      '클래스 컴포넌트는 사용할 수 없습니다. 함수형 컴포넌트를 사용하세요. (Hooks 호환성, 코드 재사용성, 번들 크기 최적화)',
  },
  // [금지] apiClient 요청에 빈 본문 {} 넘기기 — BE가 본문을 읽지 않는 요청에 의미 없는 본문을 싣는다
  // (2026-10-13 좋아요 PUT·북마크 토글·로그아웃에서 발견)
  {
    selector:
      'CallExpression[callee.object.name="apiClient"][callee.property.name=/^(post|put|patch|delete)$/] > ObjectExpression[properties.length=0]',
    message:
      '본문 없는 요청에 {}를 보내지 마세요. post·delete는 data를 빼고, put·patch는 undefined를 넘기세요.',
  },
  // [금지] 스크롤에 behavior: 'smooth' 직접 쓰기 — 기기에서 "동작 줄이기"를 켠 사용자에게도
  // 화면이 미끄러진다(WCAG 2.3.3). ScrollUtil.getBehavior()가 그 설정이면 즉시 이동으로 바꾼다
  // (2026-10-14 스크롤 5곳 정리)
  {
    selector: 'Property[key.name="behavior"][value.value="smooth"]',
    message:
      "behavior: 'smooth' 대신 behavior: ScrollUtil.getBehavior()를 쓰세요(@baechan/ui/lib/scroll/scroll.util) — 동작 줄이기 설정을 존중합니다.",
  },
  // [금지] matchMedia에 px 경계 쓰기 — Tailwind 브레이크포인트는 rem이고, 미디어 쿼리의 rem은
  // 브라우저 기본 글꼴 크기를 따라서 그 설정을 바꾼 사용자에게서 CSS 배치와 JS 판정이 갈린다
  // (2026-10-27 AppLayout·CreatePostForm·그리드 간격 정리, responsive-ux skill "브레이크포인트").
  // 문자열 인자(`'(min-width: 768px)'`)와 템플릿 인자(`` `(min-width: ${n}px)` ``)를 함께 잡는다
  {
    selector:
      'CallExpression:matches([callee.name="matchMedia"], [callee.property.name="matchMedia"]) :matches(Literal[value=/\\dpx|^px/], TemplateElement[value.raw=/\\dpx|^px/])',
    message:
      'matchMedia에 px 경계를 쓰지 마세요. @/shared/config/const의 MOBILE_MEDIA_QUERY·DESKTOP_MEDIA_QUERY나 rem 단위를 쓰세요 — 브라우저 기본 글꼴 크기를 바꾼 사용자에게서 Tailwind(rem)와 갈립니다.',
  },
  // [금지] react-hook-form watch() 호출 — react-hooks/incompatible-library는 useForm()의 반환값만 알아봐서,
  // props로 받은 form의 watch()는 놓친다(2026-11-03 usePasswordFieldsFeedback·UpdatePostForm에서 확인).
  // src에 다른 라이브러리의 watch() 호출은 없다. 기준과 근거는 docs/FE-ARCHITECTURE.md §16
  {
    selector: 'CallExpression:matches([callee.property.name="watch"], [callee.name="watch"])',
    message:
      'react-hook-form의 watch() 대신 값을 읽을 때는 useWatch({ control, name })를, 값이 바뀔 때 할 일은 form.subscribe()를 쓰세요(docs/FE-ARCHITECTURE.md §16).',
  },
];

// [금지] 뒤로가기를 표준 훅 밖에서 직접 다루기
// 이유: 뒤로가기로 닫히는 화면 요소는 useBackClosableOverlay 하나로 받는다 - 같은 주소의 히스토리 칸을 라우터로
// 넣고, 열림은 라우터 구독으로 읽는다(docs/BACK-NAVIGATION.md). 그 밖의 길은 저마다 실제 뒤로가기 검사를 빠져나간다.
// - CloseWatcher: e2e가 Android 뒤로 버튼을 못 눌러 Esc로 흉내만 냈고, 2026-11-10 실제 폰에서 창을 건너뛰고
//   페이지가 뒤로 가는 것을 놓쳤다
// - history.pushState·replaceState: 라우터가 모르는 칸이 생겨 라우터가 칸마다 싣는 번호·state와 어긋난다
// - popstate 리스너: docs/DECISIONS.md 2026-08-07 "뒤로가기 정책"의 금지 사항이 문서에만 있었다. 뒤로가기를
//   알아야 하면 RouterEvents.onPop을 쓴다
// - state에 직접 적은 열림 키(`state: { fooOpen: true }`, `<Navigate state={{ fooOpen: true }} />`): 키를 리터럴로 적으면
//   등록부(shared/config/back-closable-overlay.ts)에 없는 키도 컴파일된다. 등록부에 없는 오버레이는 실제 뒤로가기
//   검사(e2e/back-closable-overlay.cases.ts)를 거치지 않는다
// - createBackClosableOverlayState import: 칸을 직접 넣으면 창이 겹칠 때의 정책(OverlayEntry)을 건너뛰어 창이 두 개
//   쌓인다(docs/DECISIONS.md 2026-12-31). 정당한 예외는 그 줄에 이유를 적는다 - 정책 모듈 자신, state를 상수로 만들어
//   정책 모듈에 넘기는 loginDialog.store.ts, 이동과 창 열기를 한 번에 해야 하는 ProtectedRoute.tsx
// 테스트는 jsdom 주소를 replaceState로 맞추는 준비 코드와 칸을 직접 만드는 준비 코드가 있어 적용하지 않는다.
const RESTRICTED_SYNTAX_NO_RAW_BACK_HANDLING = [
  {
    selector: 'Identifier[name="CloseWatcher"]',
    message:
      'CloseWatcher를 쓰지 마세요. 뒤로가기로 닫히는 화면 요소는 useBackClosableOverlay로 엽니다(docs/BACK-NAVIGATION.md).',
  },
  {
    selector: 'CallExpression[callee.property.name=/^(pushState|replaceState)$/]',
    message:
      'history.pushState·replaceState를 직접 부르지 마세요. 라우터의 navigate를 쓰고, 뒤로가기로 닫히는 화면 요소는 useBackClosableOverlay로 엽니다(docs/BACK-NAVIGATION.md).',
  },
  {
    selector:
      ':matches(CallExpression[callee.property.name="addEventListener"][arguments.0.value="popstate"], AssignmentExpression[left.property.name="onpopstate"])',
    message:
      'popstate를 직접 듣지 마세요. 뒤로·앞으로 가기는 RouterEvents.onPop으로, 뒤로가기로 닫히는 화면 요소는 useBackClosableOverlay로 받습니다(docs/BACK-NAVIGATION.md).',
  },
  {
    selector:
      ':matches(Property[key.name="state"], JSXAttribute[name.name="state"]) Property:matches([key.name=/Open$/], [key.value=/Open$/])',
    message:
      '오버레이 열림 키를 state에 직접 적지 마세요. useBackClosableOverlay로 열거나, 훅을 쓸 수 없는 자리면 OverlayEntry.open(키)로 여세요(@/shared/lib/router/overlay-entry, docs/BACK-NAVIGATION.md).',
  },
  {
    selector: 'ImportSpecifier[imported.name="createBackClosableOverlayState"]',
    message:
      '오버레이 칸을 직접 넣지 마세요. 창이 겹칠 때의 정책을 건너뜁니다. useBackClosableOverlay로 열거나, 훅을 쓸 수 없는 자리면 OverlayEntry.open(키)로 여세요(@/shared/lib/router/overlay-entry, docs/BACK-NAVIGATION.md).',
  },
];

// [금지] 날짜 처리에 new Date()/.getTime() 직접 사용
// 이유: dayjs(value)는 문자열·Date 어느 쪽이 와도 안전한데, new Date(value)는 BE가 문자열을
// 보내는 경우 타입상 Date로 보여도 실제로 안전하지 않다(.claude/CLAUDE.md 날짜 처리 규칙).
// 문서 규칙만으로는 2026-03-15 도입 후 5개월간 위반이 안 잡혔던 사례가 있어 ESLint로 승격.
const RESTRICTED_SYNTAX_NO_NATIVE_DATE = [
  {
    selector: 'NewExpression[callee.name="Date"]',
    message: 'new Date() 대신 dayjs()를 사용하세요 (예: dayjs().toDate(), dayjs().toISOString()).',
  },
  {
    selector: 'CallExpression[callee.property.name="getTime"]',
    message: '.getTime() 대신 dayjs(value).valueOf()를 사용하세요.',
  },
];

// [금지] 화면에 그릴 상대 시간("3분 전")을 JSX 안에서 바로 계산
// 이유: 렌더하는 순간의 시계로 한 번 계산하고 끝이라, 탭을 열어 둔 채 시간이 지나도 글자가 멈춰 있는다(2026-11-24
// 사용자 보고 - 몇 시간 뒤에도 "방금 전"). RelativeTime이 1분마다·탭으로 돌아왔을 때 글자만 다시 그린다. JSX의
// `{…}`(자식·속성 값) 바로 안의 호출과 그 안의 `&&`·삼항·템플릿 문자열 한 겹까지 잡는다 - 변수에 담아 그리거나 더
// 깊이 감싼 형태는 못 잡는다. RelativeTime의 format 속성으로 넘긴 함수 안의 호출은 대상이 아니다.
const RESTRICTED_SYNTAX_NO_STALE_RELATIVE_TIME = [
  {
    selector:
      ':matches(JSXExpressionContainer, JSXExpressionContainer > LogicalExpression, JSXExpressionContainer > ConditionalExpression, JSXExpressionContainer > TemplateLiteral) > CallExpression[callee.object.name="DateUtil"][callee.property.name=/^formatRelative/]',
    message:
      '상대 시간을 JSX에서 바로 계산하면 탭을 열어 둔 채 시간이 지나도 글자가 바뀌지 않습니다. <RelativeTime date={…} format={(date, now) => DateUtil.formatRelativeShort(date, now)} />를 쓰세요(@baechan/ui/elements/RelativeTime).',
  },
];

// [금지] 정규식 lookbehind((?<=…)·(?<!…))
// 이유: 빌드 타깃 safari14(vite.config.ts)는 lookbehind를 모른다(Safari 16.4부터,
// https://caniuse.com/js-regexp-lookbehind). esbuild(0.25.12)는 정규식 문법을 낮추지 못해 경고 없이
// 리터럴을 new RegExp(...)로만 바꿔 두므로, 빌드·Node 단위 테스트·Chromium e2e는 다 통과하고 옛 Safari에서만
// 그 줄이 SyntaxError로 멈춘다(2026-11-02 #487 리뷰에서 발견). 테스트·mocks는 Node에서만 돌아 적용하지 않는다.
const RESTRICTED_SYNTAX_NO_REGEXP_LOOKBEHIND = [
  {
    selector:
      ':matches(Literal[regex.pattern=/\\(\\?<[=!]/], :matches(NewExpression, CallExpression)[callee.name="RegExp"] > Literal[value=/\\(\\?<[=!]/])',
    message:
      '정규식 lookbehind((?<=·(?<!)는 빌드 타깃 safari14가 지원하지 않아(Safari 16.4부터) 옛 Safari에서 SyntaxError가 납니다. 캡처 그룹으로 잡아 $1로 되돌려 넣거나(toast.ts), replace 뒤 split하세요(NoticeToast.tsx).',
  },
];

// [금지] HTML 문자열을 DOM에 직접 넣기(dangerouslySetInnerHTML·innerHTML·outerHTML 대입·insertAdjacentHTML)
// 이유: 문자열 속 마크업이 해석돼 `<img src='x' onerror='…'>` 같은 이벤트 속성의 스크립트가 실행된다(XSS,
// https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML#security_considerations). JSX 텍스트는
// React가 글자로 그려 이 위험이 없다. 2026-11-12 앱 코드에는 0건이라 새로 생기지 않게 막는다. 테스트는
// document.head·body를 innerHTML로 준비하는 코드가 있고 src/mocks는 배포되지 않아 적용하지 않는다.
const RESTRICTED_SYNTAX_NO_RAW_HTML = [
  {
    selector:
      ':matches(JSXAttribute[name.name="dangerouslySetInnerHTML"], AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/], CallExpression[callee.property.name="insertAdjacentHTML"])',
    message:
      'HTML 문자열을 DOM에 직접 넣지 마세요(dangerouslySetInnerHTML·innerHTML·outerHTML·insertAdjacentHTML) — 문자열 속 마크업이 해석돼 XSS가 됩니다. 값은 JSX 텍스트로 넘겨 React가 글자로 그리게 두고, 꼭 필요하면 그 줄에 eslint-disable-next-line no-restricted-syntax -- <이유>를 다세요.',
  },
];

// [금지] 값을 받지 않고 실행만 시키는 로컬 import(import './x'·import '@/x', CSS 제외)
// 이유: vite.config.ts의 treeshake.moduleSideEffects가 우리 src를 부작용 없음으로 봐서(안 쓰는 다시 내보내기가 zod를
// 첫 로딩에 끌어오지 않게) 이런 import는 운영 빌드에서 통째로 빠진다. 단위 테스트·dev 서버·e2e는 트리셰이킹을 하지
// 않아 운영에서만 드러난다 — 2026-11-12까지 dayjs 로케일이 같은 이유로 운영 번들에 없었다. 2026-11-13 앱 코드에는
// 0건(src/main.tsx의 CSS뿐)이라 새로 생기지 않게 막는다. 패키지 import('dayjs/locale/ko')는 package.json의
// sideEffects 선언을 따라 남아 대상이 아니다. `@\W`는 `@/`를 잡고 `@testing-library/…` 같은 패키지는 거른다.
// 테스트·src/mocks는 배포되지 않아 적용하지 않는다.
const RESTRICTED_SYNTAX_NO_LOCAL_SIDE_EFFECT_IMPORT = [
  {
    selector:
      'ImportDeclaration[specifiers.length=0][source.value=/^(\\.|@\\W)/]:not([source.value=/\\.css$/])',
    message:
      '값을 받지 않고 실행만 시키는 로컬 import는 운영 빌드에서 빠집니다(vite.config.ts의 treeshake.moduleSideEffects가 src를 부작용 없음으로 봄). 쓰는 값을 import하거나, 정말 실행만 필요하면 vite.config.ts 규칙에 그 파일을 예외로 더하고 그 줄에 eslint-disable-next-line no-restricted-syntax -- <이유>를 다세요.',
  },
];

// [금지] 조회 훅 이름에 Fetch를 넣거나, 더 불러오는 훅 이름에서 Infinite를 빼기
// 이유: 문서에만 적은 표준(useFetch<Entity>Query)이 지켜지지 않아 이름이 6 대 6으로 갈렸다(2026-12-21 사용자 결정,
// docs/FE-ARCHITECTURE.md §18 "조회 훅 이름 각주"). 더 불러오는 훅은 data의 모양(pages)이 달라 이름으로 구분한다.
// 렌더 중 미리 받기(usePrefetch<Entity>)는 usePrefetchInfiniteQuery를 부르므로 대상이 아니다.
const RESTRICTED_SYNTAX_QUERY_HOOK_NAME = [
  {
    selector: ':matches(VariableDeclarator, FunctionDeclaration)[id.name=/^use(Suspense)?Fetch/]',
    message:
      '조회 훅 이름에 Fetch를 넣지 마세요 — use<대상>Query, useSuspense<대상>Query로 짓습니다(예: usePostDetailQuery, docs/FE-ARCHITECTURE.md §18). fetch는 요청을 보내는 API 함수(fetchPostDetail)에만 씁니다.',
  },
  {
    selector:
      ':matches(VariableDeclarator, FunctionDeclaration)[id.name=/^use/]:not([id.name=/InfiniteQuery$/]):has(CallExpression[callee.name=/^use(Suspense)?InfiniteQuery$/])',
    message:
      '더 불러오는 조회 훅은 이름을 InfiniteQuery로 끝내세요(예: useSuspensePostsInfiniteQuery, docs/FE-ARCHITECTURE.md §18) — 돌려주는 data의 모양이 한 번에 읽는 훅과 다릅니다.',
  },
];

// [금지] 창 폭(innerWidth·outerWidth) 직접 읽기 — 아래 no-restricted-properties·globals 블록이 쓴다
const VIEWPORT_WIDTH_MESSAGE =
  '창 폭을 px로 읽어 판정하지 마세요. matchMedia에 @/shared/config/const의 MOBILE_MEDIA_QUERY·DESKTOP_MEDIA_QUERY를 쓰세요 — 브라우저 기본 글꼴 크기를 바꾼 사용자에게서 Tailwind(rem)와 갈립니다. 폭 판정이 아닌 측정이면 그 줄에 eslint-disable-next-line과 이유를 다세요.';

// queryClient 싱글턴(config/queryClient.ts)을 상대 경로로 우회 import하는 것까지 잡기 위해
// 절대 경로 문자열과 상대 경로 접미사(끝이 /react-query/config/queryClient) 둘 다 검사한다.
const QUERY_CLIENT_SINGLETON_PATH = '@/shared/lib/react-query/config/queryClient';

// sonner의 toast·UNSAFE_classNames를 직접 다뤄도 되는 폴더. 토스트 래퍼(toast.ts)와 안내 토스트(NoticeToast)가 있다
const TOAST_MODULE_DIR = '/packages/ui/src/lib/toast/';

// import 해석기가 exports에서 고를 조건. 공용 UI 패키지(@baechan/ui)를 포장본이 아니라 원본으로 푼다
// (docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5 "원본과 포장본"). 빠지면 포장본이 없을 때 해석에 실패하는데, import/no-cycle은
// 풀지 못한 import를 조용히 건너뛰어 패키지 안의 순환을 놓친다
const IMPORT_CONDITION_NAMES = ['@baechan/source', ...defaultConditionNames];

/** import 선언 전체가 타입 전용인지 (`import type {...}` / `import { type X }`) */
function isTypeOnlyImport(node) {
  if (node.importKind === 'type') {
    return true;
  }

  return (
    node.specifiers.length > 0 &&
    node.specifiers.every((specifier) => specifier.importKind === 'type')
  );
}

// 공용 UI(디자인 시스템) 규칙 모음. 경계 블록과 API 규칙 블록이 같은 파일에 함께 걸리므로 플러그인 객체를
// 하나로 둔다 - flat config는 같은 이름의 플러그인을 서로 다른 객체로 두 번 정의하면 오류를 낸다.
const customDesignSystemPlugin = {
  rules: {
    'no-use-client': noUseClientRule,
    'no-app-import-in-generic-ui': noAppImportInGenericUiRule,
    'cva-variant-keys': cvaVariantKeysRule,
    'classname-last': classNameLastRule,
  },
};

const customQueryRulesPlugin = {
  rules: {
    // [금지] queryClient 싱글턴 직접 import
    // 이유: 싱글턴을 직접 잡으면 QueryClientProvider가 주입한 클라이언트와 다른 인스턴스를
    //       만질 수 있다. 프로덕션에선 같은 인스턴스라 티가 안 나지만, 테스트가 격리
    //       클라이언트를 써도 캐시 갱신은 싱글턴으로 새서 검증이 조용히 무의미해진다.
    'no-query-client-singleton-import': {
      meta: {
        type: 'problem',
        docs: { description: 'queryClient 싱글턴 직접 import 금지 (허용목록 방식)' },
        messages: {
          singletonImport:
            'queryClient 싱글턴을 직접 import할 수 없습니다. 컴포넌트·훅에서는 useQueryClient()를, .keys.ts 같은 비-훅 모듈에서는 queryClient를 첫 인자로 받으세요.',
        },
      },
      create(context) {
        return {
          ImportDeclaration(node) {
            const source = node.source.value;

            if (typeof source !== 'string') {
              return;
            }

            if (
              source === QUERY_CLIENT_SINGLETON_PATH ||
              source.endsWith('/react-query/config/queryClient')
            ) {
              context.report({ node, messageId: 'singletonImport' });
            }
          },
        };
      },
    },
    // [금지] UI 컴포넌트에서 React Query 직접 import
    // 이유: UI(렌더링)와 데이터 fetching(비즈니스 로직)의 관심사 분리.
    //       쿼리·뮤테이션 정의는 *.queries.ts, 조합 로직은 hooks/의 커스텀 훅으로 분리한다.
    'no-direct-query-import': {
      meta: {
        type: 'problem',
        docs: { description: '@tanstack/react-query 직접 import 금지 (허용목록 방식)' },
        messages: {
          directQueryImport:
            '이 위치에서는 @tanstack/react-query를 직접 import할 수 없습니다. 쿼리·뮤테이션 정의는 *.queries.ts, 조합 로직은 hooks/의 커스텀 훅으로 분리하세요.',
        },
      },
      create(context) {
        return {
          ImportDeclaration(node) {
            const source = node.source.value;

            if (typeof source !== 'string' || !source.startsWith('@tanstack/react-query')) {
              return;
            }

            // 타입 전용 import는 런타임 의존이 아니므로 허용한다
            // (.keys.ts가 `import type { QueryClient }`로 파라미터 타입만 쓰는 경우)
            if (isTypeOnlyImport(node)) {
              return;
            }

            context.report({ node, messageId: 'directQueryImport' });
          },
        };
      },
    },
    // [금지] features 슬라이스의 hooks/ 밖에서 entity 쿼리 훅 모듈(*.queries) import
    // 이유: FE-ARCHITECTURE §6 "feature hook = 모든 비즈니스 로직. UI 파일은 훅을 호출하고
    //       JSX만 렌더링" — 조회 위치를 hooks/로 고정한다. no-direct-query-import는
    //       @tanstack/react-query 직접 import만 막아, entity가 감싼 *.queries 훅 호출은
    //       문서 규칙으로만 남아 있었다(2026-09-09 조사에서 features 2건 확인 —
    //       CreatePostForm.tsx/UpdatePostForm.tsx가 useCategoryOptionsQuery를 UI에서
    //       직접 호출 중이었다).
    'no-entity-query-import-outside-hooks': {
      meta: {
        type: 'problem',
        docs: { description: 'features·pages의 hooks/ 밖에서 entity *.queries 모듈 import 금지' },
        messages: {
          entityQueryImport:
            '이 위치에서는 entity 쿼리 훅(*.queries)을 직접 import할 수 없습니다. 조회는 같은 슬라이스의 hooks/ 커스텀 훅이나 entities/<entity>/hooks/의 공용 훅(예: useCategoryOptions)에서 하세요.',
        },
      },
      create(context) {
        return {
          ImportDeclaration(node) {
            const source = node.source.value;

            if (typeof source !== 'string' || !source.endsWith('.queries')) {
              return;
            }

            // 타입 전용 import는 런타임 의존이 아니므로 허용한다
            if (isTypeOnlyImport(node)) {
              return;
            }

            context.report({ node, messageId: 'entityQueryImport' });
          },
        };
      },
    },
    // [필수] scope로 줄 서는 mutation은 mutationFn 첫 줄에서 인증 세대를 확인한다(적용 블록의 주석 참고).
    // 규칙 본체는 단위 테스트를 위해 scripts/lib에 따로 둔다 - 그 파일 머리말 참고
    'scope-mutation-auth-epoch': scopeMutationAuthEpochRule,
    // [필수] mutation은 응답을 못 받았을 때 다시 보낼지 retry로 선언한다(적용 블록의 주석 참고). 본체 위치는 위와 같은 이유
    'mutation-retry-declared': mutationRetryRule,
  },
};

// apiClient(shared/api/client.ts)를 상대 경로로 우회 import하는 것까지 잡는다 — src에 client.ts는
// 이 파일 하나라 같은 폴더의 './client'도 이 파일이다.
const API_CLIENT_PATH = '@/shared/api/client';

const customApiRulesPlugin = {
  rules: {
    // [금지] apiClient 직접 import (적용 블록의 주석 참고)
    'no-raw-api-client-import': {
      meta: {
        type: 'problem',
        docs: { description: 'apiClient 직접 import 금지 (허용목록 방식)' },
        messages: {
          rawApiClientImport:
            "apiClient를 직접 import할 수 없습니다. specClient(@/shared/api/spec-client)로 스펙 경로를 쓰세요 — 예: specClient.get('/post/{id}', { path: { id } }).",
        },
      },
      create(context) {
        return {
          ImportDeclaration(node) {
            const source = node.source.value;

            if (typeof source !== 'string') {
              return;
            }

            const isApiClientSource =
              source === API_CLIENT_PATH || source.endsWith('/api/client') || source === './client';

            // 타입 전용 import는 런타임 호출이 아니므로 허용한다
            if (!isApiClientSource || isTypeOnlyImport(node)) {
              return;
            }

            context.report({ node, messageId: 'rawApiClientImport' });
          },
        };
      },
    },
  },
};

// Tailwind className 일관성 규칙 모음. no-hardcoded-hangul과 같은 전략(className
// prop인지 따지지 않고 Literal/TemplateLiteral 전체를 훑어 패턴을 검사) - className
// 속성 파싱을 별도로 안 해도 오탐 없이 잡을 수 있어서 이 레포 관례에 더 가깝다.
// 룰은 여기에 계속 추가된다(no-raw-color, no-classname-template-literal 등, 후속 커밋).
const customTailwindRulesPlugin = {
  rules: {
    // [금지] 숫자 그대로 쓰는 raw z-index 유틸리티(예: z 뒤에 10을 붙인 클래스)
    // 이유: 이런 숫자 조합(10, 20, 40, 50, 55, 60, 70, 80)이 8개 파일에 이름 없이
    //       흩어져 있었고, Sidebar.tsx(드로어 백드롭)와 CommentComposer.tsx(좁은 화면
    //       댓글 시트)가 같은 값(55)을 공유하는 잠재 충돌도 있었다(2026-09-13 조사,
    //       docs/DECISIONS.md 참고). 토큰 CSS(packages/ui/src/styles/tokens.css)의 @theme static
    //       블록에 8단계를 이름 붙여뒀으니 새 코드는 그 이름만 쓰게 한다.
    // (주석에 실제 클래스명을 그대로 적지 않는다 - Tailwind 스캐너가 CSS/JS 주석도
    //  텍스트로 훑어 후보로 오인식해 불필요한 유틸리티를 생성한다. 토큰 CSS의
    //  같은 문제 참고.)
    'no-raw-z-index': {
      meta: {
        type: 'problem',
        docs: {
          description: '숫자 그대로 쓰는 raw z-index 유틸리티 금지, 토큰 CSS의 명명 토큰 사용',
        },
        messages: {
          rawZIndex:
            'z-{{value}} 대신 토큰 CSS(packages/ui/src/styles/tokens.css)의 명명된 z-index 토큰(z-raised/z-hitbox/z-panel/z-nav/z-scrim/z-drawer/z-modal/z-popover) 중 하나를 사용하세요.',
        },
      },
      create(context) {
        const Z_INDEX_PATTERN = /\bz-(\d+)\b/;

        function report(node, value) {
          if (typeof value !== 'string') {
            return;
          }

          const match = Z_INDEX_PATTERN.exec(value);

          if (match) {
            context.report({ node, messageId: 'rawZIndex', data: { value: match[1] } });
          }
        }

        return {
          Literal(node) {
            report(node, node.value);
          },
          TemplateLiteral(node) {
            for (const quasi of node.quasis) {
              report(quasi, quasi.value.raw);
            }
          },
        };
      },
    },
    // [금지] 검정·흰색·명명 팔레트(gray-500 등) 리터럴 색상 클래스 - 의미 색 클래스를 쓴다
    // 이유: 2026-09-13 조사에서 12곳에 그런 리터럴이 남아 있었다.
    // 본체는 단위 테스트를 위해 scripts/lib/no-raw-color-rule.js에 둔다(2026-11-27 옮김) - 그 파일 머리말 참고
    'no-raw-color': noRawColorRule,
    // [금지] 종류가 맞지 않는 의미 색(글자 유틸리티에 배경 색 등) - 2026-11-27 게이트 3
    // 본체는 단위 테스트를 위해 scripts/lib/semantic-color-kind-rule.js에 둔다 - 그 파일 머리말 참고
    'semantic-color-kind': semanticColorKindRule,
    // [금지] 옛 shadcn 색 이름 - 새 의미 색 이름을 쓴다. 이름을 옮긴 층에만 건다(2026-11-27 게이트 3 ④, 아래 등록 블록)
    // 본체는 단위 테스트를 위해 scripts/lib/no-legacy-color-rule.js에 둔다 - 그 파일 머리말 참고
    'no-legacy-color': noLegacyColorRule,
    // [금지] 숫자·Tailwind 기본 이름·대괄호 값의 시간·곡선 유틸리티 - 토큰 클래스(duration-d4, ease-easing 등)를 쓴다
    // 이유: 같은 시간이 여러 파일에 숫자로, 일부는 JS 타이머에도 따로 적혀 있었다(2026-11-26 게이트 2에서 토큰으로 옮김).
    // 본체는 단위 테스트를 위해 scripts/lib/no-raw-motion-rule.js에 둔다 - 그 파일 머리말 참고
    'no-raw-motion': noRawMotionRule,
    // [금지] Tailwind 기본 이름·대괄호 값의 그림자 유틸리티 - 토큰 클래스(shadow-s1~shadow-s4)를 쓴다. shadow-none은 허용
    // 이유: 그림자 단계를 토큰 원본에서 정하게 했다(2026-11-26 게이트 2).
    // 본체는 단위 테스트를 위해 scripts/lib/no-raw-shadow-rule.js에 둔다 - 그 파일 머리말 참고
    'no-raw-shadow': noRawShadowRule,
    // [금지] px 단위 임의값(bracket) 폰트 크기 유틸리티
    // 이유: 12곳(h1 5·h2 3·마이크로 라벨 4)이 이런 임의값이거나 서로 다른 크기로
    //       갈려 있었다(2026-09-16 조사). 토큰 CSS(packages/ui/src/styles/tokens.css)에 역할 토큰(screen-title 등)과
    //       스케일 층(t1~t14)을 뒀으니 새 코드는 그중 하나를 쓰게 한다. 기존
    //       text-xs~text-9xl 같은 Tailwind 기본 스케일은 아직 막지 않는다 - 잔여
    //       사용처가 많아 전량 치환이 강제되기 때문(docs/plans/
    //       2026-09-16-typography-tokens-a11y-gate.md 참고).
    'no-raw-text-size': {
      meta: {
        type: 'problem',
        docs: {
          description: 'px 단위 임의값 폰트 크기 유틸리티 금지, 역할 토큰이나 스케일 토큰 사용',
        },
        messages: {
          rawTextSize:
            '"{{value}}" 대신 토큰 CSS(packages/ui/src/styles/tokens.css)의 타이포그래피 역할 토큰(text-screen-title 등) 또는 스케일 토큰(text-t1~t14)을 사용하세요.',
        },
      },
      create(context) {
        const RAW_TEXT_SIZE_PATTERN = /\btext-\[\d+(?:\.\d+)?px\]/;

        function report(node, value) {
          if (typeof value !== 'string') {
            return;
          }

          const match = RAW_TEXT_SIZE_PATTERN.exec(value);

          if (match) {
            context.report({ node, messageId: 'rawTextSize', data: { value: match[0] } });
          }
        }

        return {
          Literal(node) {
            report(node, node.value);
          },
          TemplateLiteral(node) {
            for (const quasi of node.quasis) {
              report(quasi, quasi.value.raw);
            }
          },
        };
      },
    },
    // [금지] 텍스트 크기 + font-semibold/font-bold 조합 (제목처럼 보이는 raw 클래스)
    // 이유: 이런 조합 22곳(2026-09-16 실측)이 lint를 통과한 채 남아있었다 - 그중 4곳
    //       (Dialog 제목, 포스트 카드 제목, 폴더 그룹 라벨 4곳)은 실제 제목/라벨이라
    //       역할 토큰(text-section-title 등)이나 새 토큰(text-card-title/
    //       text-group-label)으로 옮겼다(Artifact 미리보기 승인,
    //       https://claude.ai/artifact/HFhnbYBfxXTYL2HmbQQY12). 나머지는 브랜드
    //       워드마크·배지·마크다운 렌더링 헤딩·외부 링크 메타데이터처럼 제목이 아닌
    //       경우라 eslint-disable-next-line 주석으로 예외 처리했다 - 이 룰은 기계적으로
    //       "제목인지"를 판단할 수 없으므로, 새로 이 조합을 쓰는 코드는 역할 토큰을
    //       쓰거나 왜 예외인지 주석으로 남겨야 한다.
    'no-raw-title': {
      meta: {
        type: 'problem',
        docs: {
          description:
            '텍스트 크기+font-semibold/bold 조합 금지, 제목 역할 토큰이나 예외 주석 사용',
        },
        messages: {
          rawTitle:
            '"{{size}} {{weight}}" 조합은 제목처럼 보입니다. 토큰 CSS(packages/ui/src/styles/tokens.css)의 타이포그래피 역할 토큰(text-screen-title 등)을 쓰거나, 제목이 아니라면 이 줄 위에 이유를 적은 eslint-disable-next-line 주석을 다세요.',
        },
      },
      create(context) {
        const TEXT_SIZE_PATTERN = /\btext-(?:xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b/;
        const FONT_WEIGHT_PATTERN = /\bfont-(?:semibold|bold)\b/;

        function report(node, value) {
          if (typeof value !== 'string') {
            return;
          }

          const sizeMatch = TEXT_SIZE_PATTERN.exec(value);
          const weightMatch = FONT_WEIGHT_PATTERN.exec(value);

          if (sizeMatch && weightMatch) {
            context.report({
              node,
              messageId: 'rawTitle',
              data: { size: sizeMatch[0], weight: weightMatch[0] },
            });
          }
        }

        return {
          Literal(node) {
            report(node, node.value);
          },
          TemplateLiteral(node) {
            for (const quasi of node.quasis) {
              report(quasi, quasi.value.raw);
            }
          },
        };
      },
    },
    // [금지] className에 템플릿 리터럴(백틱) 사용 - cn() 대신
    // 이유: 백틱 문자열 보간은 twMerge의 충돌 정리를 거치지 않는다. FormField.tsx가
    //       이 방식으로 클래스를 조합하고 있었고(2026-09-13 발견, 유일하게 cn() 미사용
    //       shared/ui 컴포넌트), PostCard.tsx도 보간 없는 백틱을 14곳에서 습관적으로
    //       쓰고 있었다 - 전부 cn()/일반 문자열로 정리했다. className 속성에 직접
    //       쓰는 경우와, *ClassName/*Variant로 끝나는 변수를 백틱으로 초기화하는
    //       경우 둘 다 잡는다.
    'no-classname-template-literal': {
      meta: {
        type: 'problem',
        docs: {
          description: 'className에 템플릿 리터럴 대신 cn() 사용',
        },
        messages: {
          templateLiteral: 'className에는 템플릿 리터럴 대신 cn()을 사용하세요.',
        },
      },
      create(context) {
        const CLASSNAME_LIKE_PATTERN = /^(className|.*ClassName|.*Variant)$/;

        return {
          JSXAttribute(node) {
            if (
              node.name.type === 'JSXIdentifier' &&
              node.name.name === 'className' &&
              node.value?.type === 'JSXExpressionContainer' &&
              node.value.expression.type === 'TemplateLiteral'
            ) {
              context.report({ node: node.value.expression, messageId: 'templateLiteral' });
            }
          },
          VariableDeclarator(node) {
            if (
              node.id.type === 'Identifier' &&
              CLASSNAME_LIKE_PATTERN.test(node.id.name) &&
              node.init?.type === 'TemplateLiteral'
            ) {
              context.report({ node: node.init, messageId: 'templateLiteral' });
            }
          },
        };
      },
    },
  },
};

export default [
  ...tseslint.configs.recommended,
  prettierConfig,
  {
    // '**/' 없이 'dist/**/*'로만 쓰면 중첩 경로(.claude/worktrees/*/dist/ 등)를 못 잡는다.
    ignores: [
      '**/dist/**',
      '**/storybook-static/**',
      '**/node_modules/**',
      '.claude/worktrees/**',
      '**/*.md',
      '**/*.svg',
      'infra/**/*',
      // BE OpenAPI 스펙(openapi.json)에서 생성한 파일 — openapi-typescript 타입 선언(openapi.gen.ts).
      // 사람이 손대지 않고 pnpm codegen 으로만 갱신된다. lint 대상이 아니다.
      '**/src/shared/api/generated/**',
      // 공용 UI 패키지의 토큰 원본(packages/ui/tokens)에서 생성한 토큰 목록(tokens.gen.ts). pnpm tokens 로만 갱신된다.
      '**/packages/ui/src/generated/**',
      // Playwright e2e 실행 산출물(.gitignore에는 있지만 ESLint는 자동으로 읽지 않는다 —
      // 위 dist/storybook-static과 같은 종류의 누락, 2026-09-24 실측: 실패한 e2e 실행이
      // 남긴 test-results/의 트레이스 뷰어 번들이 코드처럼 검사돼 수천 건의 오탐이 났다).
      '**/playwright-report/**',
      '**/test-results/**',
      // 뮤테이션 테스트(pnpm test:mutation)가 실행 중 프로젝트를 복사해 두는 샌드박스 —
      // 실행이 중간에 끊기면 남는다.
      '**/.stryker-tmp/**',
      // Next.js 예제 앱(examples/next)이 빌드할 때 만드는 파일 - .gitignore에도 있다.
      '**/.next/**',
      '**/next-env.d.ts',
    ],
  },

  // ============================================================
  // [필수] 논리 그룹 사이 빈 줄 - 제어문 앞뒤, return 앞, 변수 선언 묶음 뒤
  // 이유: Prettier는 있는 빈 줄을 유지만 하고 새로 넣지 않는다. --fix가 채우므로 커밋하면 lint-staged가 자동으로 넣는다.
  // 주의: files를 적지 않아 ESLint가 검사하는 모든 JS·TS에 걸린다. 뒤에 적은 항목이 앞 항목을 이긴다.
  //       ESLint에 내장된 같은 이름의 규칙은 폐기 예정(11에서 삭제)이라 쓰지 않는다.
  // ============================================================
  {
    plugins: { '@stylistic': stylisticPlugin },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: ['const', 'let'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let'], next: ['const', 'let'] },
        { blankLine: 'always', prev: '*', next: [...CONTROL_BLOCKS, 'return'] },
        { blankLine: 'always', prev: CONTROL_BLOCKS, next: '*' },
      ],
    },
  },

  // 공용 UI 패키지(packages/ui/src)는 옮기기 전 자리(src/shared/…)에 걸리던 블록에 모두 함께 적는다 - 옮긴 파일이
  // 같은 규칙을 받는지는 2026-11-20 분리 리허설에서 --print-config로 비교했다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5).
  // 타입 정보는 이 블록 바로 뒤의 블록이 패키지 tsconfig로 바꿔 읽는다
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    // 'src/*.d.ts'였던 패턴이 중첩 경로(src/types/lucide-react.d.ts)를 못 잡아, 그 파일
    // 하나만 수동 eslint-disable로 회피하고 있었다 — CLAUDE.md가 이미 별도로 경고하는
    // "ignore 패턴에 **/ prefix 누락" 실수의 같은 종류 재발(2026-09-09 문서-코드 정합성
    // 감사 중 발견). '**/*.d.ts'로 넓혀 src/ 안 모든 .d.ts를 동일하게 예외 처리한다.
    ignores: ['src/main.tsx', '**/*.d.ts'],
    plugins: {
      import: importPlugin,
      prettier: prettierPlugin,
      'react-hooks': reactHooksPlugin,
    },
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
        // 타입 정보가 필요한 규칙을 사용하므로 project 옵션 유지
        // 단, 스타일 파일은 제외
        project: ['./tsconfig.app.json'],
        // 워크트리(.claude/worktrees/<name>/)마다 자기 tsconfig.json을 가진 서브 체크아웃이라
        // 명시하지 않으면 typescript-eslint가 기준 디렉터리 후보를 여러 개 찾아 파싱 에러를 낸다
        // (에디터의 ESLint 확장에서만 재현됨 — CLI는 .claude/worktrees/** 를 ignores로 안 봄)
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        console: true,
      },
    },
    // import/no-cycle(아래 rules)이 실제로 그래프를 그리려면 이 3개 설정이 전부
    // 필요하다 - 2026-09-22, 하나씩 빼고 켜본 결과 셋 중 하나만 빠져도 위반이 0건으로
    // 조용히 나온다(잡을 게 없는 게 아니라 그래프 자체를 못 그리는 것):
    //   - import/resolver(typescript): 이 레포 import가 전부 쓰는 `@/` 별칭을 읽는다.
    //     없으면 `@/`로 시작하는 모든 import가 안 보인다.
    //   - import/extensions: no-cycle의 그래프 순회 로직은 이 설정을 resolver와
    //     별개로 본다. 기본값이 .js/.mjs/.cjs뿐이라 없으면 .ts/.tsx 파일이 그래프
    //     대상에서 통째로 빠진다(resolver가 있어도 무관하게 빠짐).
    //   - import/parsers: .ts/.tsx를 @typescript-eslint/parser로 파싱하라고 알려준다.
    // 셋 중 하나라도 지우면 이 룰이 다시 "항상 통과"로 무력화되니, 고칠 땐 프로브
    // 파일(예: 서로 import하는 파일 2개)로 실제로 잡히는지 재확인한다.
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.app.json', conditionNames: IMPORT_CONDITION_NAMES },
      },
      'import/extensions': ['.js', '.jsx', '.ts', '.tsx'],
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx'],
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      // Prettier 규칙 통합
      'prettier/prettier': 'error',
      eqeqeq: 'error',
      // if/else/for/while 등 제어문은 항상 중괄호 블록 사용 (인라인 금지)
      curly: ['error', 'all'],
      'no-var': 'error',
      'no-empty-pattern': 'error',
      'no-undef': 'off',
      'import/no-default-export': 'error',
      // dependency-cruiser로 queryClient.ts↔auth.util.ts 순환 참조를 발견해 고친 뒤(#171),
      // 재발을 막을 상시 검사가 하나도 없다는 걸 알게 돼 추가했다. 이 설정이 실제로
      // 동작하려면 위 settings 3개가 전부 필요하다 - 그 주석 참고.
      'import/no-cycle': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          varsIgnorePattern: '^_',
          argsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          args: 'none',
        },
      ],
      'prefer-const': 'error',
      '@typescript-eslint/no-explicit-any': 'off',
      // TypeScript 타입 체크 강화
      // warn이지만 package.json의 lint 스크립트가 --max-warnings 0이라 실제로는 error와
      // 동일하게 pnpm lint/pre-commit을 막는다(2026-09-09 문서-코드 정합성 감사 중, 이
      // 줄의 예전 주석 "ESLint가 실패하지 않도록"이 실제와 반대라는 걸 발견해 정정).
      // severity를 'warn'으로 유지한 이유는 tsc(type-check 스크립트)가 이미 이 타입
      // 에러들을 별도로 잡아내므로, ESLint 쪽에서는 --fix 등 도구가 warn/error를
      // 구분해 다르게 취급할 여지를 남겨두기 위함이다.
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',

      // React Hooks 규칙
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // React 공식 lint 규칙(v7 recommended-latest의 React Compiler 진단 규칙).
      // 컴파일러를 도입하지 않아도 쓸 수 있다 — https://react.dev/reference/eslint-plugin-react-hooks
      // 기존 위반은 eslint-suppressions.json에 기록돼 있다(새 코드만 막는다). 고친 뒤엔
      // `pnpm exec eslint . --prune-suppressions`로 그 기록을 지운다
      'react-hooks/static-components': 'error',
      'react-hooks/use-memo': 'error',
      'react-hooks/void-use-memo': 'error',
      'react-hooks/preserve-manual-memoization': 'error',
      'react-hooks/immutability': 'error',
      'react-hooks/globals': 'error',
      'react-hooks/refs': 'error',
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/error-boundaries': 'error',
      'react-hooks/purity': 'error',
      'react-hooks/set-state-in-render': 'error',
      'react-hooks/unsupported-syntax': 'warn',
      'react-hooks/config': 'error',
      'react-hooks/gating': 'error',
      // useForm()의 watch() 같은 API를 만나면 컴파일러가 그 컴포넌트·훅 분석을 멈춰(throw), 위 규칙들도
      // 그 함수 전체에서 돌지 않는다(eslint-plugin-react-hooks 7.1.1 development.js의 knownIncompatible 분기).
      // 그래서 컴파일러를 안 써도 켠다 - 값은 useWatch, 변경 구독은 form.subscribe로 쓴다
      'react-hooks/incompatible-library': 'error',
    },
  },
  // 공용 UI 패키지 파일은 앱 tsconfig에 들어 있지 않다 - 타입 정보와 import 해석을 패키지 tsconfig로 읽는다
  {
    files: ['packages/ui/src/**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        project: ['./packages/ui/tsconfig.json'],
      },
    },
    settings: {
      'import/resolver': {
        typescript: {
          project: './packages/ui/tsconfig.json',
          conditionNames: IMPORT_CONDITION_NAMES,
        },
      },
    },
  },
  // Import 규칙: 일반 파일은 절대 경로(@/) 사용 강제
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['src/main.tsx', 'src/app/App.tsx'],
    plugins: {
      'custom-import': {
        rules: {
          // 룰 key 이름(no-relative-import-except-styles)은 이 레포에 실재했던 styled-
          // components(.styles.ts) 컨벤션 시절 이름이 그대로 남은 것이다. 그 컨벤션은
          // 폐기됐고(레포에 .styles.ts 파일 자체가 없음, 2026-09-09 문서-코드 정합성
          // 감사 중 발견) 로직도 순수 "상대경로 금지"로 단순화했지만, 다른 곳에서
          // 이 rule key를 참조하므로 이름 자체는 안 바꿨다.
          'no-relative-import-except-styles': {
            meta: {
              type: 'problem',
              docs: {
                description:
                  '일반 파일은 절대 경로(@/, 공용 UI 패키지 안은 @baechan/ui/) 사용 강제, 상대 경로(./, ../) 금지',
              },
              messages: {
                relativeImport:
                  './ 대신 절대 경로 import를 사용해주세요(앱은 @/, 공용 UI 패키지 packages/ui 안은 @baechan/ui/).',
              },
            },
            create(context) {
              return {
                ImportDeclaration(node) {
                  const importPath = node.source.value;

                  if (typeof importPath !== 'string') return;

                  if (importPath.startsWith('./') || importPath.startsWith('../')) {
                    context.report({ node, messageId: 'relativeImport' });
                  }
                },
              };
            },
          },
          'no-sonner-toast-direct-import': {
            meta: {
              type: 'problem',
              docs: {
                description:
                  "'sonner'에서 toast를 직접 import 금지. @baechan/ui/lib/toast/toast 를 사용해야 카테고리별 위치 정책(성공=하단, 오류=상단)이 적용됨",
              },
              messages: {
                sonnerDirectImport:
                  "'sonner'에서 toast를 직접 import할 수 없습니다. @baechan/ui/lib/toast/toast 를 사용해주세요. (카테고리별 위치 정책 적용)",
              },
            },
            create(context) {
              return {
                ImportDeclaration(node) {
                  const importPath = node.source.value;

                  if (importPath !== 'sonner') return;

                  const filename = context.getFilename().replace(/\\/g, '/');

                  if (filename.includes(TOAST_MODULE_DIR)) return;

                  const hasToastSpecifier = node.specifiers.some(
                    (specifier) =>
                      specifier.type === 'ImportSpecifier' && specifier.imported.name === 'toast'
                  );

                  if (hasToastSpecifier) {
                    context.report({ node, messageId: 'sonnerDirectImport' });
                  }
                },
              };
            },
          },
          'no-toast-unsafe-class-names': {
            meta: {
              type: 'problem',
              docs: {
                description:
                  '토스트 래퍼의 UNSAFE_classNames는 토스트 폴더(packages/ui/src/lib/toast/) 안에서만 쓴다. 버튼 배치는 래퍼가 정한다(docs/FE-ARCHITECTURE.md §14 "버튼 배치")',
              },
              messages: {
                unsafeClassNames:
                  'UNSAFE_classNames는 토스트 폴더(packages/ui/src/lib/toast/) 안에서만 쓸 수 있습니다. 토스트의 버튼 자리·닫기 X는 래퍼가 정합니다. 새 모양이 필요하면 그 폴더에 토스트 함수를 만들고 스토리(sonner.stories.tsx나 NoticeToast.stories.tsx)에 견본을 더해주세요.',
              },
            },
            create(context) {
              return {
                Property(node) {
                  const name = node.key.type === 'Identifier' ? node.key.name : node.key.value;

                  if (name !== 'UNSAFE_classNames') {
                    return;
                  }

                  const filename = context.getFilename().replace(/\\/g, '/');

                  if (filename.includes(TOAST_MODULE_DIR)) {
                    return;
                  }

                  context.report({ node, messageId: 'unsafeClassNames' });
                },
              };
            },
          },
        },
      },
    },
    rules: {
      'custom-import/no-relative-import-except-styles': 'error',
      'custom-import/no-sonner-toast-direct-import': 'error',
      'custom-import/no-toast-unsafe-class-names': 'error',
    },
  },
  // 클릭 가능한 요소는 인터랙티브 시맨틱(button/role)이 필요 - 커스텀 규칙
  // onClick만 달린 div/span 등은 커서(토큰 CSS packages/ui/src/styles/tokens.css의 인터랙션 커서 규칙)와 키보드 접근성이
  // 모두 빠진다. INTERACTIVE_ROLES는 토큰 CSS의 커서 규칙 선택자 목록과 동일하게 유지한다.
  {
    files: ['src/**/*.tsx', 'packages/ui/src/**/*.tsx'],
    ignores: ['**/*.stories.tsx', 'src/test/**/*.tsx'],
    plugins: {
      'custom-a11y': {
        rules: {
          'clickable-needs-interactive-element': {
            meta: {
              type: 'problem',
              docs: {
                description:
                  'onClick이 있는 비-인터랙티브 요소(div/span 등)는 Button 또는 role 지정 필요',
              },
              messages: {
                needsInteractiveElement:
                  '"{{tag}}"에 onClick만 달려 있습니다. @baechan/ui/atoms/button 의 Button(또는 <button>)을 사용하거나, 불가피하면 role="button"과 키보드 핸들러(onKeyDown)를 함께 지정해주세요.',
              },
            },
            create(context) {
              const NON_INTERACTIVE_TAGS = new Set([
                'div',
                'span',
                'li',
                'p',
                'img',
                'svg',
                'section',
                'article',
                'ul',
                'ol',
                'td',
                'tr',
                'header',
                'footer',
                'nav',
                'main',
                'aside',
                'figure',
                'h1',
                'h2',
                'h3',
                'h4',
                'h5',
                'h6',
              ]);
              const INTERACTIVE_ROLES = new Set([
                'button',
                'link',
                'menuitem',
                'menuitemcheckbox',
                'menuitemradio',
                'option',
                'tab',
                'switch',
                'checkbox',
                'radio',
              ]);

              function isIconComponent(name) {
                return /^[A-Z].*Icon$/.test(name);
              }

              return {
                JSXOpeningElement(node) {
                  if (node.name.type !== 'JSXIdentifier') {
                    return;
                  }

                  const tag = node.name.name;

                  if (!NON_INTERACTIVE_TAGS.has(tag) && !isIconComponent(tag)) {
                    return;
                  }

                  const hasOnClick = node.attributes.some(
                    (attr) => attr.type === 'JSXAttribute' && attr.name?.name === 'onClick'
                  );

                  if (!hasOnClick) {
                    return;
                  }

                  const ariaHiddenAttr = node.attributes.find(
                    (attr) => attr.type === 'JSXAttribute' && attr.name?.name === 'aria-hidden'
                  );
                  const isAriaHiddenTrue =
                    ariaHiddenAttr?.value?.type === 'Literal' &&
                    ariaHiddenAttr.value.value === 'true';

                  if (isAriaHiddenTrue) {
                    return;
                  }

                  const roleAttr = node.attributes.find(
                    (attr) => attr.type === 'JSXAttribute' && attr.name?.name === 'role'
                  );

                  if (roleAttr) {
                    // role이 문자열 리터럴이 아니면(동적 계산 등) 판단할 수 없으니 통과시킨다
                    if (roleAttr.value?.type !== 'Literal') {
                      return;
                    }

                    if (INTERACTIVE_ROLES.has(roleAttr.value.value)) {
                      return;
                    }
                  }

                  context.report({ node, messageId: 'needsInteractiveElement', data: { tag } });
                },
              };
            },
          },
        },
      },
    },
    rules: {
      'custom-a11y/clickable-needs-interactive-element': 'error',
    },
  },
  // 접근성 규칙 묶음(eslint-plugin-jsx-a11y 권장). axe는 테스트가 여는 화면만 보지만 이 규칙은 열지 않는 화면의 코드도 본다.
  // 규칙은 HTML 요소 이름만 알아보므로 우리 부품을 그 부품이 그리는 요소에 잇는다 - 받은 속성을 그 요소에 그대로 넘기는
  // 부품과 alt를 이미지에 넘기는 부품만 적는다(방법은 토스와 같다: https://frontend-fundamentals.com/a11y/eslint/design-system.html)
  {
    files: ['src/**/*.tsx', 'packages/ui/src/**/*.tsx', 'examples/next/app/**/*.tsx'],
    plugins: { 'jsx-a11y': jsxA11yPlugin },
    settings: {
      'jsx-a11y': {
        // Checkbox·Switch·SelectTrigger는 잇지 않는다 - 실제 역할이 checkbox·switch·combobox인데 button으로 이으면 그 역할에
        // 맞는 aria-invalid를 잘못이라고 한다. Link는 아래 링크 규칙 두 개에서만 잇는다 - 여기에 적으면 역할을 보는 규칙들이
        // to를 주소로 알아보지 못해(href라는 이름만 본다) 멀쩡한 링크를 막는다
        components: {
          Button: 'button',
          ActionButton: 'button',
          ActionChip: 'button',
          EditButton: 'button',
          FilterChip: 'button',
          ToggleButton: 'button',
          Input: 'input',
          PasswordInput: 'input',
          SearchInput: 'input',
          Textarea: 'textarea',
          Label: 'label',
          SentenceText: 'span',
          AvatarImage: 'img',
          LinkThumbnail: 'img',
        },
      },
    },
    rules: {
      ...jsxA11yPlugin.flatConfigs.recommended.rules,
      'jsx-a11y/anchor-has-content': ['error', { components: ['Link', 'NavLink'] }],
      'jsx-a11y/anchor-is-valid': [
        'error',
        {
          components: ['Link', 'NavLink'],
          specialLink: ['to'],
          aspects: ['noHref', 'invalidHref', 'preferButton'],
        },
      ],
      // 글쓰기 화면의 URL 칸처럼 일부러 정한 자동 초점이 있다(docs/plans/2026-10-16-submit-url-autofocus.md)
      'jsx-a11y/no-autofocus': 'off',
    },
  },
  // 파일 명명 규칙 (unicorn/filename-case)
  // 비-ASCII 문자 검사 (한글 등) - 커스텀 규칙
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    plugins: {
      'custom-filename': {
        rules: {
          'no-non-ascii-filename': {
            meta: {
              type: 'problem',
              docs: {
                description: '파일명에 비-ASCII 문자 사용 금지',
              },
              messages: {
                nonAscii:
                  '파일명 "{{filename}}"에 비-ASCII 문자가 포함되어 있습니다. ASCII 문자만 사용해주세요.',
              },
            },
            create(context) {
              return {
                Program(node) {
                  const filename = context.getFilename();
                  const basename = filename.split('/').pop() || '';
                  // 확장자 제거
                  const nameWithoutExt = basename.replace(/\.(ts|tsx|js|jsx)$/, '');
                  // 비-ASCII 문자 검사 (한글, 한자, 일본어 등)
                  const nonAsciiRegex = /[^\x00-\x7F]/;

                  if (nonAsciiRegex.test(nameWithoutExt)) {
                    context.report({
                      node,
                      messageId: 'nonAscii',
                      data: {
                        filename: basename,
                      },
                    });
                  }
                },
              };
            },
          },
        },
      },
    },
    rules: {
      'custom-filename/no-non-ascii-filename': 'error',
    },
  },
  // Storybook 스토리 title은 파일 경로에서 계산한 값과 같아야 한다 - 커스텀 규칙
  // 사이드바 위치는 파일 경로가 아니라 title 문자열만 따르므로, 손으로 적다 보면
  // 'Temp/...'처럼 경로와 무관한 그룹이 생긴다(2026-09-21 검증용 스토리가 그대로
  // 공개 배포된 사례). 변환 규칙은 docs/FE-ARCHITECTURE.md §18 "Storybook 스토리" 참고.
  // 자동 수정은 두지 않는다 - 스토리 URL이 title에서 나오므로 pre-commit의 --fix가
  // URL을 조용히 바꾸지 않게 기대값만 메시지로 보여준다.
  // no-story-name: 사이드바 이름은 export 이름만 쓴다(scripts/lib/no-story-name-rule.js).
  {
    files: ['src/**/*.stories.tsx', 'packages/ui/src/**/*.stories.tsx'],
    plugins: {
      'custom-storybook': {
        rules: {
          'title-matches-path': {
            meta: {
              type: 'problem',
              docs: {
                description: '스토리 title을 파일 경로에서 계산한 값과 일치시킨다',
              },
              messages: {
                missingTitle:
                  '스토리 meta에 title이 없습니다. "{{expected}}"로 지정해주세요. (docs/FE-ARCHITECTURE.md §18)',
                mismatch:
                  '스토리 title "{{actual}}"이 파일 경로와 다릅니다. "{{expected}}"로 바꿔주세요. (docs/FE-ARCHITECTURE.md §18)',
              },
            },
            create(context) {
              const toPascal = (segment) =>
                segment === 'ui'
                  ? 'UI'
                  : segment
                      .split('-')
                      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                      .join('');

              // src/<layer>/<...dirs>/<Name>.stories.tsx → <Layer>/<...Dirs>/<Name>
              // - shared 밖의 ui 세그먼트와 _ 접두사(내부 전용) 폴더는 생략
              // - 마지막 폴더명이 컴포넌트명과 같으면 중복이라 생략(dialog/image-viewer/ImageViewer → Dialog/ImageViewer)
              // - 공용 UI 패키지(packages/ui/src/<...>)는 옮기기 전 자리(src/shared/ui/<...>)로 계산한다 - 공개 Storybook
              //   주소(shared-ui-...)를 지킨다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5)
              function computeExpectedTitle(filename) {
                const normalized = filename.replace(/\\/g, '/');
                const relative = normalized.includes('/packages/ui/src/')
                  ? `shared/ui/${normalized.split('/packages/ui/src/').pop()}`
                  : normalized.split('/src/').pop();
                const parts = relative.split('/');
                const name = toPascal(parts.pop().replace(/\.stories\.tsx$/, ''));
                const [layer, ...dirs] = parts;
                const segments = [
                  toPascal(layer),
                  ...dirs
                    .filter((dir) => !dir.startsWith('_') && !(dir === 'ui' && layer !== 'shared'))
                    .map(toPascal),
                ];

                if (segments.at(-1).toLowerCase() === name.toLowerCase()) {
                  segments.pop();
                }

                return [...segments, name].join('/');
              }

              function unwrapExpression(node) {
                let current = node;

                while (
                  current &&
                  (current.type === 'TSSatisfiesExpression' || current.type === 'TSAsExpression')
                ) {
                  current = current.expression;
                }

                return current;
              }

              // export default meta → const meta = {...} 의 객체 리터럴을 찾는다
              function findMetaObject(declaration) {
                const target = unwrapExpression(declaration);

                if (target?.type === 'ObjectExpression') {
                  return target;
                }

                if (target?.type !== 'Identifier') {
                  return null;
                }

                const variable = context.sourceCode
                  .getScope(declaration)
                  .variables.find((item) => item.name === target.name);
                const init = unwrapExpression(variable?.defs[0]?.node.init);

                return init?.type === 'ObjectExpression' ? init : null;
              }

              return {
                ExportDefaultDeclaration(node) {
                  const metaObject = findMetaObject(node.declaration);

                  if (!metaObject) {
                    return;
                  }

                  const expected = computeExpectedTitle(context.filename);
                  const titleProperty = metaObject.properties.find(
                    (property) =>
                      property.type === 'Property' &&
                      property.key.type === 'Identifier' &&
                      property.key.name === 'title'
                  );

                  if (!titleProperty) {
                    context.report({
                      node: metaObject,
                      messageId: 'missingTitle',
                      data: { expected },
                    });

                    return;
                  }

                  const actual = titleProperty.value.value;

                  if (actual !== expected) {
                    context.report({
                      node: titleProperty.value,
                      messageId: 'mismatch',
                      data: { actual: String(actual), expected },
                    });
                  }
                },
              };
            },
          },
          'no-story-name': noStoryNameRule,
        },
      },
    },
    rules: {
      'custom-storybook/title-matches-path': 'error',
      'custom-storybook/no-story-name': 'error',
    },
  },
  // 공식 Storybook 규칙(export 형식·PascalCase·play 함수·.storybook/main의 addon 설치 여부 등).
  // 파일 범위(*.stories.*, .storybook/main.*)는 설정이 스스로 정한다. 2026-11-18 도입 시 위반 0건.
  ...storybookPlugin.configs['flat/recommended'],
  // 위 묶음은 스토리 파일에서 react-hooks/rules-of-hooks를 끈다(설치본 dist/index.js의
  // storybook:recommended:stories-rules). 이 레포 스토리는 훅을 PascalCase 컴포넌트 안에서만 써
  // 켜진 채로 통과하므로, 도입 전처럼 다시 켠다(2026-11-18 사용자 결정).
  {
    files: ['src/**/*.stories.tsx', 'packages/ui/src/**/*.stories.tsx'],
    rules: {
      'react-hooks/rules-of-hooks': 'error',
    },
  },
  // Atoms 폴더: kebab-case
  {
    files: ['packages/ui/src/atoms/**/*.{ts,tsx}'],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },
  // 컴포넌트 파일: PascalCase
  {
    files: ['src/**/*.tsx', 'packages/ui/src/**/*.tsx'],
    ignores: [
      'src/main.tsx',
      'src/app/App.tsx',
      'src/test/**/*.{ts,tsx}',
      'packages/ui/src/test/**/*.{ts,tsx}',
      'packages/ui/src/atoms/**/*.tsx', // atoms 폴더는 위 규칙에서 처리
      // 약어로 시작하는 파일명 허용 (UI, URL 등)
      ...ALLOWED_ACRONYMS.map((acronym) => `**/${acronym}*.tsx`),
    ],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'pascalCase' }],
    },
  },
  // Custom Hook 파일: camelCase (use*.ts, use*.tsx)
  // 원래 'use*.tsx'만 대상이었는데, 이 레포의 실제 훅 파일은 전부 .ts라 이 블록이
  // use*.test.tsx 12개(JSX Wrapper가 필요해 .tsx인 테스트 파일)만 우연히 검증하고
  // 정작 훅 본체 53개는 아무 파일명 규칙도 안 받고 있었다(2026-09-09 문서-코드
  // 정합성 감사 중 발견, 이미 전부 camelCase로 지켜지고 있어 위반은 없었음 — 예방
  // 목적으로 승격). .ts를 추가해 둘 다 검증한다.
  {
    files: ['src/**/use*.{ts,tsx}', 'packages/ui/src/**/use*.{ts,tsx}'],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'camelCase' }],
    },
  },
  // 유틸리티 파일: kebab-case (common.util.ts, date.util.ts 등)
  {
    files: ['src/**/utils/**/*.{ts,tsx}'],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },
  // API 파일: kebab-case.api.ts
  {
    files: ['src/**/*.api.ts'],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },
  // Queries 파일: kebab-case.queries.ts
  {
    files: ['src/**/*.queries.ts'],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },
  // 타입 파일: kebab-case (shared/types 폴더)
  {
    files: ['src/**/types/**/*.ts'],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },
  // Schema 파일: kebab-case.schema.ts
  {
    files: ['src/**/*.schema.ts'],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },
  // 설정 파일: kebab-case (config 폴더)
  // ignores가 원래 'src/**/config/*.ts'(config 폴더 직속 자식 전부)였는데, 이 레포의
  // config 파일 12개가 전부 직속 자식이라 사실상 이 블록 전체가 무력화돼 있었다
  // (2026-09-09 문서-코드 정합성 감사 중 발견). queryClient.ts(camelCase)만 리네임
  // 범위가 커서 개별 예외로 남기고 나머지 11개는 검사 대상으로 되돌렸다 — 되돌린
  // 상태로도 위반 0건임을 확인했다.
  {
    files: ['src/**/config/**/*.ts'],
    ignores: ['src/shared/lib/react-query/config/queryClient.ts'],
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },

  // ============================================================
  // 프로젝트 금지 패턴 (no-restricted-syntax)
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['src/shared/utils/date.util.ts', '**/*.test.{ts,tsx}', 'src/mocks/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...RESTRICTED_SYNTAX_COMMON,
        ...RESTRICTED_SYNTAX_NO_NATIVE_DATE,
        ...RESTRICTED_SYNTAX_NO_STALE_RELATIVE_TIME,
        ...RESTRICTED_SYNTAX_QUERY_HOOK_NAME,
        ...RESTRICTED_SYNTAX_NO_REGEXP_LOOKBEHIND,
        ...RESTRICTED_SYNTAX_NO_RAW_BACK_HANDLING,
        ...RESTRICTED_SYNTAX_NO_RAW_HTML,
        ...RESTRICTED_SYNTAX_NO_LOCAL_SIDE_EFFECT_IMPORT,
      ],
    },
  },
  // date.util.ts(dayjs 구현 자체)·테스트 파일·MSW mocks(fixture·handler — 실행 중 BE 응답이
  // 아니라 테스트가 직접 통제하는 리터럴 날짜라 dayjs 안전성 문제가 없다)는 날짜 규칙만
  // 제외 — getState·클래스 컴포넌트 금지는 그대로 적용한다(ESLint flat config는 같은 rule
  // key가 겹치는 files에 다시 나오면 배열을 병합하지 않고 통째로 덮어쓰므로, 공통 규칙을
  // 여기서도 명시해야 사라지지 않는다). date.util.ts는 배포되는 코드라 lookbehind·뒤로가기 직접 처리·HTML 직접 넣기·실행만 시키는 로컬 import 금지는 남긴다
  {
    files: ['src/shared/utils/date.util.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...RESTRICTED_SYNTAX_COMMON,
        ...RESTRICTED_SYNTAX_NO_REGEXP_LOOKBEHIND,
        ...RESTRICTED_SYNTAX_NO_RAW_BACK_HANDLING,
        ...RESTRICTED_SYNTAX_NO_RAW_HTML,
        ...RESTRICTED_SYNTAX_NO_LOCAL_SIDE_EFFECT_IMPORT,
      ],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'src/mocks/**'],
    rules: {
      'no-restricted-syntax': ['error', ...RESTRICTED_SYNTAX_COMMON],
    },
  },

  // ============================================================
  // [금지] 창 폭(innerWidth·outerWidth) 직접 읽기
  // 이유: px 숫자라 `innerWidth >= 768`처럼 비교하면 Tailwind 브레이크포인트(rem)와 갈린다 — 미디어
  //       쿼리의 rem은 브라우저 기본 글꼴 크기를 따른다(responsive-ux skill "브레이크포인트"). 위
  //       matchMedia px 셀렉터는 인자만 봐서 이 비교를 못 잡으므로, 비교식 모양 대신 읽기 자체를
  //       막는다 — 변수에 담았다 비교하거나 상수와 비교해도 걸린다. window.innerWidth·구조 분해는
  //       no-restricted-properties가, window. 없이 쓴 전역은 no-restricted-globals가 잡는다.
  //       두 rule key는 이 블록에서만 선언한다 — 다른 블록에서 다시 선언하면 이 목록이 통째로 덮어써진다.
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-properties': [
        'error',
        { property: 'innerWidth', message: VIEWPORT_WIDTH_MESSAGE },
        { property: 'outerWidth', message: VIEWPORT_WIDTH_MESSAGE },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'innerWidth', message: VIEWPORT_WIDTH_MESSAGE },
        { name: 'outerWidth', message: VIEWPORT_WIDTH_MESSAGE },
      ],
    },
  },

  // ============================================================
  // [금지] 테스트 건너뛰기(.skip·.fixme·x 접두사)와 단독 실행(.only)
  // 이유: 건너뛴 테스트는 통과로 보이지만 아무것도 지키지 않고, .only가 남으면 나머지 테스트가
  //       조용히 빠진다. Claude가 편집할 때는 test-guard 훅이 확인 창을 띄우지만, 그 밖의 경로는
  //       못 막으므로 린트로 막는다. Playwright는 본문 안 조건부 test.skip(조건, 이유)도 막는다 — 정당한
  //       예외(환경 문제 등)는 그 줄에 `eslint-disable-next-line <규칙> -- <이유>`를 단다
  //       (docs/plans/2026-10-13-test-skip-only-lint.md). vitest의 it.skipIf·runIf는 이 규칙이 잡지 못한다.
  //       vitest는 .only를 자동으로 지우지 않게 fixable을 끈다 — lint-staged가 eslint --fix를 돌려서,
  //       켜 두면 커밋할 때 말없이 사라진다. CI 실행 단계에서도 vitest(allowOnly 기본값)와
  //       Playwright(playwright.config.ts의 forbidOnly)가 .only를 실패로 처리한다.
  // ============================================================
  {
    files: ['src/**/*.{test,spec}.{ts,tsx}', 'packages/ui/src/**/*.{test,spec}.{ts,tsx}'],
    plugins: { vitest: vitestPlugin },
    rules: {
      'vitest/no-focused-tests': ['error', { fixable: false }],
      'vitest/no-disabled-tests': 'error',
    },
  },
  {
    files: ['e2e/**/*.ts'],
    plugins: { playwright: playwrightPlugin },
    rules: {
      'playwright/no-focused-test': 'error',
      'playwright/no-skipped-test': ['error', { disallowFixme: true }],
    },
  },

  // (Zustand getState() 금지는 위 RESTRICTED_SYNTAX_COMMON에 이미 포함돼 있다 — 여기 있던
  // 중복 블록은 제거했다. ESLint flat config는 같은 rule key가 겹치는 files에 다시 나오면
  // 배열을 병합하지 않고 통째로 덮어쓰므로, 이 중복이 위 블록의 no-restricted-syntax 전체
  // (getState + 클래스 컴포넌트 금지 + 이번에 추가한 dayjs 규칙)를 무력화하고 있었다 —
  // 2026-09-08 dayjs 규칙 추가 중 발견)
  // ============================================================
  // [금지] queryClient 싱글턴 직접 import — src/** 전체 금지 + 허용목록
  // 이유: 싱글턴을 직접 잡으면 QueryClientProvider가 주입한 클라이언트와 다른 인스턴스를
  //       만질 수 있다. 프로덕션에선 같은 인스턴스라 티가 안 나지만, 테스트가 격리
  //       클라이언트를 써도 캐시 갱신은 싱글턴으로 새서 검증이 조용히 무의미해진다
  //       (2026-09-09 이전 entities/*/api/*.queries.test.ts가 전부 이 이유로 싱글턴을
  //       provider에 직접 꽂고 있었다).
  // 주의: no-restricted-imports로 쓰면 아래 FSD 레이어 블록이 같은 rule key를 다시
  //       선언해 통째로 덮어쓴다 — 그래서 고유 rule key의 커스텀 룰로 만들었다.
  //       (FSD 블록과 files가 겹치지 않는 src/mocks/handlers/** 블록은 no-restricted-imports를
  //       그대로 쓴다 — 아래 "[금지] MSW 기본 핸들러" 블록)
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: [
      // 싱글턴을 provider에 주입하는 유일한 지점
      'src/app/providers/QueryProvider.tsx',
      // clearAll()/clearQueries()가 React 트리 밖(fetch 인터셉터, 전역 캐시 에러 핸들러)
      // 에서 호출되어 useQueryClient()를 쓸 수 없다
      'src/shared/utils/auth.util.ts',
    ],
    plugins: { 'custom-query-rules': customQueryRulesPlugin },
    rules: {
      'custom-query-rules/no-query-client-singleton-import': 'error',
    },
  },

  // ============================================================
  // [금지] apiClient 직접 import — src/** 전체 금지 + 허용목록
  // 이유: apiClient.get<T>('문자열')은 URL과 응답 타입 T가 따로라, 엉뚱한 경로에 엉뚱한 T를 적어도
  //       컴파일이 통과한다. BE 호출은 생성 스펙 경로가 요청·응답 타입을 정하는 specClient로만
  //       한다(docs/OPENAPI-CODEGEN.md §5-2, 2026-10-30 *.api.ts 9개 이관과 함께 도입).
  // 타입 전용 import는 룰 구현에서 통과시킨다. no-restricted-imports가 아니라 커스텀 룰인 이유는
  // 위 queryClient 블록의 "주의"와 같다(FSD 레이어 블록과 rule key가 겹친다).
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: [
      // apiClient 위에 스펙 경로 타입을 얹는 유일한 지점
      'src/shared/api/spec-client.ts',
      // 테스트 인프라·콜로케이션 테스트(토큰 갱신·세션 만료 등 apiClient 자체를 검증한다)
      'src/test/**/*.{ts,tsx}',
      '**/*.test.{ts,tsx}',
    ],
    plugins: { 'custom-api-rules': customApiRulesPlugin },
    rules: {
      'custom-api-rules/no-raw-api-client-import': 'error',
    },
  },

  // ============================================================
  // [금지] @tanstack/react-query 직접 import — src/** 전체 금지 + 허용목록
  // 이유: UI(렌더링)와 데이터 fetching(비즈니스 로직)의 관심사 분리. 이전엔 src/**/ui/**만
  //       막았는데, 그러면 ui/ 밖이면 아무 데서나 훅을 쓸 수 있어 3-Layer 계약이 실질적으로
  //       강제되지 않았다 → 허용목록 방식으로 전환(2026-09-09).
  // 타입 전용 import(import type { QueryClient })는 룰 구현에서 통과시킨다.
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: [
      // 앱 부트스트랩 — QueryProvider, QueryErrorResetBoundary
      'src/app/**/*.{ts,tsx}',
      // React Query 인프라 자체 (queryClient.ts, utils/hooks.ts)
      'src/shared/lib/react-query/**/*.{ts,tsx}',
      // 3-Layer API의 Layer 3 — 쿼리·뮤테이션 훅을 정의하는 자리
      'src/**/api/*.queries.ts',
      // hooks/ 세그먼트 — entity/feature/widget/page 커스텀 훅
      'src/**/hooks/**/*.{ts,tsx}',
      // 테스트 인프라·콜로케이션 테스트
      'src/test/**/*.{ts,tsx}',
      '**/*.test.{ts,tsx}',
    ],
    plugins: { 'custom-query-rules': customQueryRulesPlugin },
    rules: {
      'custom-query-rules/no-direct-query-import': 'error',
    },
  },

  // ============================================================
  // [금지] features·pages 레이어의 hooks/ 밖에서 entity 쿼리 훅(*.queries) import
  // 이유: FE-ARCHITECTURE §6은 features에 예외를 두지 않는다(§8의 "query 1개 + trivial
  //       파생" 예외는 widgets 한정). ui/만 막으면 utils/·config/로 새므로
  //       no-direct-query-import와 같은 허용목록 방식(hooks/만 허용)을 쓴다. pages도
  //       features와 동일하게 예외 없이 적용한다(2026-09-29, `.claude/CLAUDE.md`
  //       "레이어별 허용 세그먼트" 표에 pages hooks/ 도입과 함께).
  // widgets는 이 블록의 대상이 아니다: §8 예외는 "파생이 trivial한가"라는 사람 판단이라
  //       ESLint가 평가할 수 없다. 파일 단위 ignore로 흉내 내면 그 파일에 앞으로 들어올
  //       모든 쿼리까지 영구 면제가 되므로, widgets는 문서(§8)와 /code-review로 지킨다.
  // ============================================================
  {
    files: ['src/features/**/*.{ts,tsx}', 'src/pages/**/*.{ts,tsx}'],
    ignores: [
      'src/features/**/hooks/**/*.{ts,tsx}',
      'src/pages/**/hooks/**/*.{ts,tsx}',
      '**/*.test.{ts,tsx}',
    ],
    plugins: { 'custom-query-rules': customQueryRulesPlugin },
    rules: {
      'custom-query-rules/no-entity-query-import-outside-hooks': 'error',
    },
  },

  // ============================================================
  // [필수] scope로 줄 서는 mutation은 mutationFn 첫 줄에서 assertMutationAuthEpochUnchanged(context)를 부른다
  // 이유: 줄에서 기다리는 사이 다른 탭에서 계정이 바뀌면 차례가 왔을 때 요청이 새 계정으로 나간다.
  //       FE-ARCHITECTURE §11 "같은 대상의 연속 mutation" 6번에 문서로만 있던 규칙이라(#391·#381에서
  //       6곳에 넣음) 새 scope mutation이 빠뜨려도 막을 장치가 없었다(2026-10-15).
  //       테스트는 scope mutation을 일부러 확인 없이 만들기도 해서 제외한다.
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', 'src/test/**', 'src/mocks/**'],
    plugins: { 'custom-query-rules': customQueryRulesPlugin },
    rules: {
      'custom-query-rules/scope-mutation-auth-epoch': 'error',
    },
  },

  // ============================================================
  // [필수] mutation은 retry를 false 또는 shouldRetryIdempotentMutation으로 선언한다
  // 이유: 선언하지 않으면 기본값 0이라 응답을 못 받았을 때 어떻게 할지 아무도 정하지 않은 채로 넘어간다.
  //       다시 보내면 안 되는 요청(등록)이 있어 전역 기본값으로 켤 수 없다(docs/FE-ARCHITECTURE.md §28).
  //       다시 보내는 요청은 차례가 왔을 때의 계정이 다를 수 있어 첫 줄에서 인증 세대도 확인한다.
  //       테스트는 mutation을 일부러 선언 없이 만들기도 해서 제외한다.
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', 'src/test/**', 'src/mocks/**'],
    plugins: { 'custom-query-rules': customQueryRulesPlugin },
    rules: {
      'custom-query-rules/mutation-retry-declared': 'error',
    },
  },

  // ============================================================
  // [필수] 한 Zustand 스토어에서 두 개 이상 꺼내면 useShallow로 한 번에 묶는다
  // 이유: 한 줄씩 꺼내면 여러 값이 같은 스토어에서 왔다는 것이 드러나지 않는다(docs/FE-ARCHITECTURE.md §29,
  //       2026-12-21 사용자 결정). 셀렉터 없이 통째로 꺼내기와 useShallow 없이 새 객체·배열을 돌려주기도 함께 막는다.
  //       useShallow 안에서 map 등으로 새 배열을 만드는 것은 잡지 못한다.
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', '**/*.stories.{ts,tsx}', 'src/test/**', 'src/mocks/**'],
    plugins: { 'custom-zustand': { rules: { 'group-store-selectors': groupStoreSelectorsRule } } },
    rules: {
      'custom-zustand/group-store-selectors': 'error',
    },
  },

  // ============================================================
  // [금지] openConfirm에 확인창 글자를 직접 적기
  // 이유: 여는 코드가 본문과 버튼을 따로 짝지으면 Storybook의 확인창 모음이 그 짝을 베껴 적어야 하고, 한쪽만 고치면
  //       어긋난다(docs/FE-ARCHITECTURE.md §10, 2027-01-01 사용자 결정). 공용 UI 패키지의 스토리는 앱 문구를 쓸 수 없어
  //       견본 글자를 직접 적으므로 src에만 건다.
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    plugins: {
      'custom-dialog': { rules: { 'confirm-texts-from-config': confirmDialogTextsRule } },
    },
    rules: {
      'custom-dialog/confirm-texts-from-config': 'error',
    },
  },

  // ============================================================
  // [금지] 배럴 파일(index 파일, 값 re-export)
  // 이유: 2026-11-07 이 레포에서 직접 측정했다(docs/PERFORMANCE.md "배럴 비교 (직접 측정)"). shared까지
  //       묶은 배럴은 문구 저장이 전체 새로고침으로 바뀌고 런타임 순환 54건·단위 테스트 138개 실패를 낳았다.
  //       슬라이스별 배럴은 타입체크 +381ms·/post load +57ms로 작지만 그 대가로 얻는 이득을 확인하지 못해
  //       함께 막는다. 예전 근거였던 부팅·빌드 지연(Vercel 글의 수치)은 이 레포에서 재현되지 않았다.
  //       entities의 @x는 FSD 교차 참조 표기, test/utils.tsx는 testing-library를 함께 내보내는 테스트 도구라 제외한다.
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    plugins: {
      'custom-barrel-rules': {
        rules: {
          'no-index-file': noIndexFileRule,
          'no-value-reexport': noValueReExportRule,
        },
      },
    },
    rules: {
      'custom-barrel-rules/no-index-file': 'error',
      'custom-barrel-rules/no-value-reexport': 'error',
    },
  },
  {
    files: ['src/entities/**/@x/**', 'src/test/utils.tsx'],
    rules: {
      'custom-barrel-rules/no-value-reexport': 'off',
    },
  },

  // ============================================================
  // [금지] 한글 UI 문자열 하드코딩
  // 이유: 모든 사용자 노출 문자열은 src/shared/config/texts.ts의 TEXTS로
  //       중앙 관리해야 함. 직접 작성 시 다국어/문구 일관성 관리가 불가능해짐.
  //       texts.ts 자기 자신과 테스트/목 픽스처는 예외.
  //       no-literal-a11y-name은 화면 읽기 프로그램이 읽는 문구를, no-literal-jsx-text는 JSX에 직접 적은
  //       글자를 영어까지 막는다(본체는 scripts/lib/).
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: [
      'src/shared/config/texts.ts', // TEXTS 단일 소스
      'src/shared/config/whats-new-entries.ts', // "새로운 기능" 화면의 글(첫 로딩에 싣지 않으려고 TEXTS와 나눔)
      'src/shared/config/guidelines.ts', // "운영 원칙" 화면의 글(위와 같은 이유)
      'packages/ui/src/texts/ko-ui-texts.ts', // 공용 UI 부품의 한국어 문구 묶음(앱 문구를 import할 수 없다)
      'src/test/**/*.{ts,tsx}', // 테스트 인프라
      'src/mocks/**/*.{ts,tsx}', // MSW 목/픽스처
      '**/*.test.{ts,tsx}', // 콜로케이션 테스트
      '**/*.stories.{ts,tsx}', // Storybook
      'src/shared/utils/date.util.ts', // 날짜 로케일 포맷 (i18n 예외)
      'src/shared/utils/common.util.ts', // 숫자/통화 로케일 포맷 (i18n 예외)
    ],
    plugins: {
      'custom-i18n': {
        rules: {
          'no-literal-a11y-name': noLiteralA11yNameRule,
          'no-literal-jsx-text': noLiteralJsxTextRule,
          'no-hardcoded-hangul': {
            meta: {
              type: 'problem',
              docs: {
                description: '한글 UI 문자열 하드코딩 금지 (TEXTS로 중앙 관리)',
              },
              messages: {
                hardcodedHangul:
                  '한글 UI 문자열은 직접 작성할 수 없습니다. src/shared/config/texts.ts의 TEXTS.*에 키를 추가한 뒤 참조하세요.',
              },
            },
            create(context) {
              // 한글(완성형/자모/호환자모) 감지
              const hangulRegex = /[가-힣ᄀ-ᇿ㄰-㆏]/;

              function report(node, value) {
                if (typeof value === 'string' && hangulRegex.test(value)) {
                  context.report({ node, messageId: 'hardcodedHangul' });
                }
              }

              return {
                JSXText(node) {
                  report(node, node.value);
                },
                Literal(node) {
                  // import 경로 등은 Literal이지만 한글이 없으므로 자연히 통과
                  report(node, node.value);
                },
                TemplateLiteral(node) {
                  for (const quasi of node.quasis) {
                    report(quasi, quasi.value.raw);
                  }
                },
              };
            },
          },
        },
      },
    },
    rules: {
      'custom-i18n/no-hardcoded-hangul': 'error',
      'custom-i18n/no-literal-a11y-name': 'error',
      'custom-i18n/no-literal-jsx-text': 'error',
    },
  },

  // ============================================================
  // [금지] 라우트 경로 문자열 하드코딩
  // 이유: 2026-09-22, queryClient.ts의 전역 401 핸들러에 window.location.href =
  //       '/auth/login'이 AuthUtil.clearAll()의 기본값(ROUTES_PATHS.AUTH.LOGIN)과
  //       별개로 하드코딩돼 있던 걸 발견해(#171) 재발 방지로 추가했다. '/'로 시작하는
  //       문자열은 API_ENDPOINTS 등 무관한 곳에도 흔해 no-hardcoded-hangul처럼 값
  //       패턴만으로 훑으면 오탐이 너무 크다 - 대신 실제로 문제가 됐던 호출 컨텍스트
  //       (navigate 호출·window.location.href 대입·JSX to prop)만 좁혀서 검사한다.
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: [
      'src/shared/config/route-paths.ts', // ROUTES_PATHS 단일 소스
      'src/test/**/*.{ts,tsx}', // 테스트 인프라
      'src/mocks/**/*.{ts,tsx}', // MSW 목/픽스처
      '**/*.test.{ts,tsx}', // 콜로케이션 테스트
      '**/*.stories.{ts,tsx}', // Storybook
    ],
    plugins: {
      'custom-route': {
        rules: {
          'no-hardcoded-route-path': {
            meta: {
              type: 'problem',
              docs: {
                description: '라우트 경로 문자열 하드코딩 금지 (ROUTES_PATHS로 중앙 관리)',
              },
              messages: {
                hardcodedPath:
                  '경로 문자열을 직접 쓰지 마세요. src/shared/config/route-paths.ts의 ROUTES_PATHS.*를 참조하세요.',
              },
            },
            create(context) {
              // '/'로 시작(프로토콜 상대 경로 '//...'는 외부 URL이라 제외)
              const ROUTE_LIKE = /^\/(?!\/)/;

              function isRoutePathLiteral(node) {
                return (
                  !!node &&
                  node.type === 'Literal' &&
                  typeof node.value === 'string' &&
                  ROUTE_LIKE.test(node.value)
                );
              }

              return {
                // window.location.href = '/...'
                'AssignmentExpression[left.type="MemberExpression"]'(node) {
                  const { left, right } = node;

                  if (
                    left.property?.name === 'href' &&
                    left.object?.type === 'MemberExpression' &&
                    left.object.property?.name === 'location' &&
                    isRoutePathLiteral(right)
                  ) {
                    context.report({ node: right, messageId: 'hardcodedPath' });
                  }
                },
                // navigate('/...') 또는 xxx.navigate('/...') (NavigationService.navigate 포함)
                CallExpression(node) {
                  const callee = node.callee;
                  const isNavigateCall =
                    (callee.type === 'Identifier' && callee.name === 'navigate') ||
                    (callee.type === 'MemberExpression' && callee.property?.name === 'navigate');

                  if (isNavigateCall && isRoutePathLiteral(node.arguments[0])) {
                    context.report({ node: node.arguments[0], messageId: 'hardcodedPath' });
                  }
                },
                // <Link to="/..."> / <Navigate to="/...">
                JSXAttribute(node) {
                  if (node.name?.name !== 'to') {
                    return;
                  }

                  const value = node.value;
                  const literal =
                    value?.type === 'JSXExpressionContainer' ? value.expression : value;

                  if (isRoutePathLiteral(literal)) {
                    context.report({ node: literal, messageId: 'hardcodedPath' });
                  }
                },
              };
            },
          },
        },
      },
    },
    rules: {
      'custom-route/no-hardcoded-route-path': 'error',
    },
  },

  // ============================================================
  // [금지] 범용 공용 UI 부품의 앱 결합 — 앱 모듈(@/)·라우터 import 금지
  // 이유: 범용 부품이 앱 문구(TEXTS)·라우터·스토어를 import하면 패키지로 내든 파일을 복사해 가든 다른
  //       프로젝트에서 쓸 수 없다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1). 앱 전용 목록과 규칙 본체는
  //       scripts/lib/ui-boundary-rule.js에 있다.
  // 대상: 공용 UI 패키지와 src/shared/ui. src/shared/ui에는 앱 전용 부품만 남아 지금은 모두 예외지만, 범용 부품을
  //       여기에 잘못 만들면 이 규칙과 앱 계약 테스트(src/shared/ui/ApiContract.test.tsx)가 알려 준다.
  // no-restricted-imports가 아니라 커스텀 룰인 이유는 queryClient 블록의 "주의"와 같다
  // (아래 FSD 레이어 블록과 rule key가 겹친다).
  // ============================================================
  {
    files: ['src/shared/ui/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: [
      // 패키지의 스토리·테스트는 아래 패키지 블록의 no-restricted-imports가 앱 경로를 막는다
      '**/*.stories.{ts,tsx}',
      '**/*.test.{ts,tsx}',
      ...APP_ONLY_UI_FILES,
    ],
    plugins: { 'custom-design-system': customDesignSystemPlugin },
    rules: {
      'custom-design-system/no-app-import-in-generic-ui': 'error',
    },
  },

  // ============================================================
  // [금지] 공용 UI 부품의 API 규칙 위반 — 종류 속성 이름, className을 합치는 자리
  // 이유: 부품마다 종류를 고르는 속성 이름과 className이 통하는 방식이 다르면, 패키지로 쓰는 쪽이 부품마다
  //       외워야 하고 낸 뒤에는 이름을 바꾸기 어렵다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.4). 규칙 본체는
  //       scripts/lib/ui-api-rule.js에 있다.
  // 대상: 공용 UI 전체. 앱 전용 부품도 같은 규칙을 따른다(경계 블록과 달리 예외 목록이 없다).
  // ============================================================
  {
    files: ['src/shared/ui/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['**/*.stories.{ts,tsx}', '**/*.test.{ts,tsx}'],
    plugins: { 'custom-design-system': customDesignSystemPlugin },
    rules: {
      'custom-design-system/cva-variant-keys': 'error',
      'custom-design-system/classname-last': 'error',
    },
  },

  // ============================================================
  // FSD 레이어 경계 규칙: app → pages → widgets → features → entities → shared
  // 하위 레이어는 상위 레이어를 import할 수 없음
  // ============================================================

  // shared (최하위): entities, features, widgets, pages, app import 불가
  {
    files: ['src/shared/**/*.ts', 'src/shared/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/entities/**'],
              message: 'shared 레이어는 entities 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/features/**'],
              message: 'shared 레이어는 features 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/widgets/**'],
              message: 'shared 레이어는 widgets 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/pages/**'],
              message: 'shared 레이어는 pages 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/app/**'],
              message: 'shared 레이어는 app 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
          ],
        },
      ],
    },
  },

  // 공용 UI 패키지(packages/ui): 앱 코드(@/) import 불가. 패키지 안끼리는 @baechan/ui/…로 가리킨다. shared 블록의
  // 레이어 목록보다 넓게 막아(앱의 모든 레이어) 그 목록을 따로 두지 않는다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5)
  {
    files: ['packages/ui/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/**'],
              message:
                '공용 UI 패키지(packages/ui)는 앱 코드(@/)를 import할 수 없습니다. 패키지 안 파일은 @baechan/ui/…로 가져오고, 앱이 정할 값(문구·링크·이동)은 속성이나 Provider로 받습니다. (근거: docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5)',
            },
          ],
        },
      ],
    },
  },

  // 공용 UI 패키지 소스의 'use client' 금지 — 포장본을 만들 때 붙인다(규칙 본체: scripts/lib/no-use-client-rule.js)
  {
    files: ['packages/ui/src/**/*.{ts,tsx}'],
    plugins: { 'custom-design-system': customDesignSystemPlugin },
    rules: {
      'custom-design-system/no-use-client': 'error',
    },
  },

  // entities: features, widgets, pages, app import 불가 (shared OK)
  {
    files: ['src/entities/**/*.ts', 'src/entities/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/**'],
              message: 'entities 레이어는 features 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/widgets/**'],
              message: 'entities 레이어는 widgets 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/pages/**'],
              message: 'entities 레이어는 pages 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/app/**'],
              message: 'entities 레이어는 app 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
          ],
        },
      ],
    },
  },

  // features: widgets, pages, app import 불가 (entities, shared OK)
  {
    files: ['src/features/**/*.ts', 'src/features/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/widgets/**'],
              message: 'features 레이어는 widgets 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/pages/**'],
              message: 'features 레이어는 pages 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/app/**'],
              message: 'features 레이어는 app 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
          ],
        },
      ],
    },
  },

  // widgets: pages, app import 불가 (features, entities, shared OK)
  {
    files: ['src/widgets/**/*.ts', 'src/widgets/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/pages/**'],
              message: 'widgets 레이어는 pages 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
            {
              group: ['@/app/**'],
              message: 'widgets 레이어는 app 레이어를 import할 수 없습니다. (역방향 의존성)',
            },
          ],
        },
      ],
    },
  },

  // pages: app import 불가 (widgets, features, entities, shared OK)
  {
    files: ['src/pages/**/*.ts', 'src/pages/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app/**'],
              message:
                'pages 레이어는 app 레이어를 import할 수 없습니다. (app → pages 순서만 허용)',
            },
          ],
        },
      ],
    },
  },

  // ============================================================
  // [금지] MSW 기본 핸들러에서 msw의 http·HttpResponse 직접 import
  // 이유: 기본 핸들러는 스펙 타입 http(src/mocks/http.ts)와 봉투 헬퍼(MockEnvelopeUtil)로만 응답해
  //       경로·응답 모양을 스펙(openapi.gen.ts)과 컴파일 단계에서 대조한다. msw의 http는 경로·본문
  //       타입이 없고, HttpResponse는 null 본문(new HttpResponse(null)·HttpResponse.json(null))이
  //       스펙 타입 검사를 빠져나간다(src/mocks/http.test.ts, docs/OPENAPI-CODEGEN.md §5-5).
  //       스펙 밖 요청(외부 스토리지)은 http.untyped를 쓴다.
  // 주의: 같은 rule key를 쓰는 위 FSD 레이어 블록은 src/mocks/**를 다루지 않아 서로 덮어쓰지 않는다.
  // ============================================================
  {
    files: ['src/mocks/handlers/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'msw',
              importNames: ['http', 'HttpResponse'],
              message:
                "기본 핸들러는 '@/mocks/http'의 스펙 타입 http와 MockEnvelopeUtil로 응답합니다. 스펙 밖 요청은 http.untyped를 쓰세요.",
            },
          ],
        },
      ],
    },
  },

  // ============================================================
  // Tailwind className 일관성 규칙 (customTailwindRulesPlugin)
  // ============================================================
  {
    files: ['src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['**/*.stories.tsx', '**/*.test.{ts,tsx}'],
    plugins: { 'custom-tailwind': customTailwindRulesPlugin },
    rules: {
      'custom-tailwind/no-raw-z-index': 'error',
      'custom-tailwind/no-raw-color': 'error',
      'custom-tailwind/semantic-color-kind': 'error',
      'custom-tailwind/no-raw-text-size': 'error',
      'custom-tailwind/no-raw-motion': 'error',
      'custom-tailwind/no-raw-shadow': 'error',
      'custom-tailwind/no-raw-title': 'error',
      'custom-tailwind/no-classname-template-literal': 'error',
    },
  },
  // 옛 shadcn 색 이름은 별칭을 지워(2026-12-01 3a단계 PR 1) 클래스가 오류 없이 CSS만 안 만들어진다. 그래서 스토리·테스트·
  // 예제 앱까지 막는다(docs/DESIGN-SYSTEM.md §5 "색 이름")
  {
    files: [
      'src/**/*.{ts,tsx}',
      'packages/ui/src/**/*.{ts,tsx}',
      'examples/next/app/**/*.{ts,tsx}',
    ],
    plugins: { 'custom-tailwind': customTailwindRulesPlugin },
    rules: {
      'custom-tailwind/no-legacy-color': 'error',
    },
  },
];
