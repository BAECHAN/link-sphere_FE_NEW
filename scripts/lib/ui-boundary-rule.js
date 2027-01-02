// 범용 공용 UI 부품이 이 앱에 묶이지 않게 막는 ESLint 규칙(eslint.config.js의
// custom-design-system/no-app-import-in-generic-ui). 문구·라우터만 막으면 인증 스토어 같은 새 결합을 못 잡아
// 앱 경로(@/)를 모두 막고, 외부 패키지는 라우터만 막는다. 범용 부품과 보조 모듈은 모두 공용 UI 패키지(@baechan/ui)에
// 있어 앱 경로가 필요 없다(분류 근거: docs/DESIGN-SYSTEM-PRINCIPLES.md §5).
// 상대 경로 import는 custom-import/no-relative-import-except-styles가 막아 여기서 보지 않는다.
// no-barrel-rules.js와 같은 이유로 설정 파일 밖에 두고 단위 테스트로 고정한다
// (src/test/scripts/ui-boundary-rule.test.ts). 패키지는 import하지 않는다 - dependency-cruiser가 이 디렉터리 안까지 따라간다.

const APP_PREFIX = '@/';
const ROUTER_PACKAGE = /^react-router(-dom)?(\/|$)/;

/**
 * src/shared/ui에 남는 앱 전용 부품 파일(스토리·테스트 제외). 이 규칙의 예외 목록(eslint.config.js)이자, 앱 계약 테스트
 * (src/shared/ui/ApiContract.test.tsx)가 폴더에 이 파일들만 있는지 보는 목록이다. 범용 부품이면 여기 더하지 않고
 * packages/ui에 만든다. 앱 전용으로 본 이유는 docs/DESIGN-SYSTEM-PRINCIPLES.md §5에 적는다.
 */
export const APP_ONLY_UI_FILES = [
  'src/shared/ui/elements/AppErrorFallback.tsx',
  'src/shared/ui/elements/AsyncBoundary.tsx',
  'src/shared/ui/elements/MarkdownContent.tsx',
  'src/shared/ui/elements/QueryErrorFallback.tsx',
  'src/shared/ui/elements/ShortcutHint.tsx',
  'src/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs.tsx',
  'src/shared/ui/elements/dialog/image-viewer/GlobalImageViewer.tsx',
  'src/shared/ui/elements/dialog/image-viewer/imageViewer.store.ts',
];

/**
 * 범용 공용 UI 부품의 import를 본다. 타입 전용 import도 본다 - 타입도 패키지 안에 있어야 쓸 수 있다.
 *
 * @type {import('eslint').Rule.RuleModule}
 */
export const noAppImportInGenericUiRule = {
  meta: {
    type: 'problem',
    docs: {
      description: '범용 공용 UI 부품에서 앱 모듈·라우터 import 금지',
    },
    messages: {
      router:
        '범용 공용 UI 부품은 라우터({{source}})를 import할 수 없습니다. 링크·이동은 쓰는 쪽이 속성(슬롯·콜백)으로 넘깁니다. (근거: docs/DESIGN-SYSTEM-PRINCIPLES.md §1)',
      module:
        '범용 공용 UI 부품은 앱 모듈({{source}})을 import할 수 없습니다. 범용 부품은 packages/ui에 만들고 패키지 이름(@baechan/ui/...)으로 가져옵니다. 부품이 스스로 보여 주는 글자는 useUiTexts()로 읽고, 앱 전용 부품이면 scripts/lib/ui-boundary-rule.js의 APP_ONLY_UI_FILES에 적습니다. (근거: docs/DESIGN-SYSTEM-PRINCIPLES.md §1)',
    },
  },
  create(context) {
    function checkSource(node) {
      if (node.source?.type !== 'Literal' || typeof node.source.value !== 'string') {
        return;
      }

      const source = node.source.value;

      if (ROUTER_PACKAGE.test(source)) {
        context.report({ node: node.source, messageId: 'router', data: { source } });

        return;
      }

      if (source.startsWith(APP_PREFIX)) {
        context.report({ node: node.source, messageId: 'module', data: { source } });
      }
    }

    return {
      ImportDeclaration: checkSource,
      ExportNamedDeclaration: checkSource,
      ExportAllDeclaration: checkSource,
      ImportExpression: checkSource,
    };
  },
};
