import { describe, expect, it } from 'vitest';

import { MarkdownContent } from '@/shared/ui/elements/MarkdownContent';
import { ShortcutHint } from '@/shared/ui/elements/ShortcutHint';
import { render } from '@/test/utils';

// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { APP_ONLY_UI_FILES } from '../../../scripts/lib/ui-boundary-rule.js';

// src/shared/ui에는 앱 전용 부품만 남는다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5). 범용 부품의 계약은 공용 UI 패키지의
// packages/ui/src/ApiContract.test.tsx가 본다. 여기서는 세 가지를 본다.
// - 이 폴더의 부품 파일이 앱 전용 목록과 같은가 - 범용 부품을 여기에 만들면 실패한다.
// - 앱 전용 부품마다 ref·나머지 속성·className 가운데 무엇을 받는지 표에 적었는가.
// - 부품 토큰을 쓰지 않는 이유를 표에 적었는가(레시피는 패키지 부품만 읽는다 - .dependency-cruiser.cjs).

const UI_FILES = import.meta.glob<Record<string, unknown>>(
  ['./**/*.{ts,tsx}', '!./**/*.stories.tsx', '!./**/*.test.{ts,tsx}'],
  { eager: true }
);

const CLASS_NAME_ONLY = { ref: 'none', rest: 'none', className: 'target' } as const;
const NOTHING = { ref: 'none', rest: 'none', className: 'none' } as const;

/** 앱 전용 부품이 약속하는 것. 뜻은 패키지 계약 테스트의 ASSEMBLY_CONTRACTS와 같다 */
const APP_ONLY_CONTRACTS = {
  AppErrorFallback: NOTHING,
  AsyncBoundary: NOTHING,
  GlobalImageViewer: NOTHING,
  MarkdownContent: CLASS_NAME_ONLY,
  QueryErrorFallback: NOTHING,
  RouteAlertDialogs: NOTHING,
  ShortcutHint: CLASS_NAME_ONLY,
};

/** 부품 토큰(레시피)을 읽지 않는 이유. 키는 확장자를 뺀 파일 이름이다 */
const COMPONENT_TOKENS_OUTSIDE: Record<string, string> = {
  AppErrorFallback:
    'ErrorLayout, Button, CenteredSpinner를 조립하기만 한다(앱 전용). 클래스가 없다',
  AsyncBoundary:
    'Suspense와 에러 경계에 CenteredSpinner와 ErrorLayout을 이어 주기만 한다(앱 전용). 클래스가 없다',
  GlobalImageViewer:
    'ImageViewer에 스토어와 뒤로가기 규약을 이어 주기만 한다(앱 전용). 클래스가 없다',
  MarkdownContent:
    '본문 글을 링크, 이미지, 코드 칸, 제목으로 바꿔 그린다(앱 전용). 본문의 줄 높이와 줄바꿈, 링크의 글자색·호버 색(의미 색 클래스, 호버는 투명도)·밑줄·전환, 이미지 버튼과 줄 칸의 블록 배치, 이미지 자리의 크기·바탕(의미 색 클래스)·모서리·여백·맞춤·넘침 자르기, 이미지의 크기 상한·모서리·여백·맞춤, 코드 칸의 바탕(의미 색 클래스)·모서리·여백·글자 크기·글꼴·넘침·줄바꿈 유지, 제목의 글자 크기·두께·여백을 직접 적는다',
  QueryErrorFallback:
    'useFailedQueryRecovery에 Spinner와 Button을 이어 준다(앱 전용). 가운데 정렬과 줄 사이 간격·여백, 글자색(의미 색 클래스)과 글자 크기를 직접 적는다',
  RouteAlertDialogs: 'GlobalAlertDialogs에 라우터 위치를 이어 주기만 한다(앱 전용). 클래스가 없다',
  ShortcutHint:
    'Kbd에 단축키 등록부의 키 글자를 넣는다(앱 전용). 겹쳐 그리는 배치와 줄바꿈 막기, 툴팁과 같은 진한 바탕·글자색(의미 색 클래스), 터치 기기에서 숨기기를 직접 적는다',
};

function componentNames() {
  return Object.keys(UI_FILES)
    .filter((path) => path.endsWith('.tsx'))
    .map((path) => path.replace(/^.*\/|[.]tsx$/g, ''))
    .sort();
}

/** 부품으로 내보낸 이름 - 대문자로 시작하는 함수나 forwardRef·memo로 만든 객체다 */
function exportedParts() {
  return Object.entries(UI_FILES)
    .filter(([path]) => path.endsWith('.tsx'))
    .flatMap(([, exported]) => Object.entries(exported))
    .filter(
      ([name, value]) =>
        /^[A-Z]/.test(name) &&
        (typeof value === 'function' ||
          (typeof value === 'object' && value !== null && '$$typeof' in value))
    )
    .map(([name]) => name)
    .sort();
}

describe('앱에 남은 공용 UI 부품', () => {
  it('부품 파일이 앱 전용 목록과 같다 - 범용 부품은 packages/ui에 만든다', () => {
    const files = Object.keys(UI_FILES).map((path) => path.replace(/^[.]\//, 'src/shared/ui/'));

    expect(files.sort()).toEqual([...APP_ONLY_UI_FILES].sort());
  });

  it('내보낸 부품이 모두 계약 표에 있고, 표에는 없는 부품이 남아 있지 않다', () => {
    expect(Object.keys(APP_ONLY_CONTRACTS).sort()).toEqual(exportedParts());
  });

  it('부품 파일마다 부품 토큰을 쓰지 않는 이유가 있고, 표에는 없는 파일이 남아 있지 않다', () => {
    expect(Object.keys(COMPONENT_TOKENS_OUTSIDE).sort()).toEqual(componentNames());
  });

  it('ShortcutHint: className이 배지에 닿는다', () => {
    const { container } = render(
      <ShortcutHint shortcut="toggleSidebar" className="api-contract-class" />
    );

    expect(container.firstElementChild).toHaveClass('api-contract-class');
  });

  it('MarkdownContent: className이 맨 바깥 요소에 닿는다', () => {
    const { container } = render(<MarkdownContent content="text" className="api-contract-class" />);

    expect(container.firstElementChild).toHaveClass('api-contract-class');
  });
});
