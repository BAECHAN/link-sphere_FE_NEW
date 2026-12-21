import { describe, expect, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 판정 규칙을 여기서 검증한다(선례: story-status.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { checkStoryDocs, DOCGEN_OPTIONS } from '../../../scripts/lib/story-docs.js';

const INTRO = `import { ArgTypes, Canvas, Meta } from '@storybook/addon-docs/blocks';
import { ComponentStatus } from '../../../../.storybook/ComponentStatus';
import { Button } from './button';
import * as Stories from './button.stories';

<Meta of={Stories} />

# Button

<ComponentStatus />

누르면 동작이 일어나는 버튼이에요.

<Canvas of={Stories.Default} />
`;

const SECTIONS = `
## 쓰는 법

\`\`\`bash
# 코드 안의 주석은 제목이 아니다
\`\`\`

\`\`\`tsx
<Card>보여 주기만 하는 코드는 import하지 않아도 된다</Card>
\`\`\`

## 예제

### 종류

\`variant\`로 골라요.

<Canvas of={Stories.Variants} />

## 가이드라인

- 이유 없이 막지 않아요. 링크면 \`<Link>\`를 감싸요.

## 접근성

- Tab 키로 초점이 와요.

## 속성

<ArgTypes of={Button} />
`;

const DOC = INTRO + SECTIONS;

function check(
  mdx: string | null,
  {
    props = [{ name: 'variant', description: '종류를 정해요.' }],
  }: { props?: { name: string; description: string }[] } = {}
) {
  return checkStoryDocs({
    components: [{ path: 'atoms/button', mdx, exports: [{ name: 'Button', props }] }],
  });
}

describe('공용 UI 부품 문서', () => {
  it('틀을 지키고 속성마다 설명이 있으면 통과한다', () => {
    expect(check(DOC)).toEqual({ checked: 1, problems: [] });
  });

  it('문서가 없으면 어느 부품인지 알린다', () => {
    expect(check(null).problems).toEqual(['atoms/button: 옆에 부품 문서(.mdx)가 없습니다']);
  });

  it('절이 빠지면 지금 있는 절을 알린다', () => {
    expect(check(DOC.replace('## 접근성', '### 접근성')).problems).toEqual([
      'atoms/button: 절은 "쓰는 법 → 예제 → 가이드라인 → 접근성 → 속성" 순서여야 합니다(지금: 쓰는 법 → 예제 → 가이드라인 → 속성)',
    ]);
  });

  it('내용 없이 제목만 있는 절을 알린다', () => {
    expect(check(DOC.replace('- Tab 키로 초점이 와요.\n', '')).problems).toEqual([
      'atoms/button: "접근성" 절이 비어 있습니다',
    ]);
  });

  it('제목이 없거나 둘이면 알린다', () => {
    const message = 'atoms/button: 제목(# 부품 이름)이 맨 앞에 하나 있어야 합니다';

    expect(check(DOC.replace('# Button\n', '')).problems).toEqual([message]);
    expect(check(`${DOC}\n# 또 제목\n`).problems).toEqual([message]);
  });

  it('소개 글과 미리보기가 빠지면 각각 알린다', () => {
    expect(check(DOC.replace('누르면 동작이 일어나는 버튼이에요.', '')).problems).toEqual([
      'atoms/button: 제목 아래에 소개 글이 없습니다',
    ]);
    expect(check(DOC.replace('<Canvas of={Stories.Default} />', '')).problems).toEqual([
      'atoms/button: 소개 글 아래에 미리보기(<Canvas>)가 없습니다',
    ]);
  });

  it('쓰는 이름을 import하지 않았으면 이름마다 한 번씩 알린다', () => {
    const missing = (name: string) => `atoms/button: ${name}을(를) import하지 않고 씁니다`;

    expect(check(DOC.replace('ArgTypes, Canvas, Meta', 'ArgTypes, Meta')).problems).toEqual([
      missing('Canvas'),
    ]);
    expect(check(DOC.replace(/^import \* as Stories.*$/m, '')).problems).toEqual([
      missing('Stories'),
    ]);
    expect(check(DOC.replace(/^import { Button }.*$/m, '')).problems).toEqual([missing('Button')]);
  });

  it('여러 줄에 걸친 import와 바꿔 붙인 이름도 알아본다', () => {
    const reformatted = DOC.replace(
      'import { Button } from',
      'import {\n  ButtonIcon,\n  SubmitButton as Button,\n} from'
    );

    expect(check(reformatted).problems).toEqual([]);
  });

  it('예제에 설명 글이 없으면 예제 제목과 함께 알린다', () => {
    expect(check(DOC.replace('`variant`로 골라요.\n', '')).problems).toEqual([
      'atoms/button: 예제 "종류"에 설명 글이 없습니다',
    ]);
  });

  it('여러 줄로 쓴 화면은 설명 글로 세지 않는다', () => {
    const multiline = DOC.replace(
      '`variant`로 골라요.\n\n<Canvas of={Stories.Variants} />',
      "<Canvas\n  of={Stories.Variants}\n  story={{ inline: false, height: '360px' }}\n/>"
    );

    expect(check(multiline).problems).toEqual(['atoms/button: 예제 "종류"에 설명 글이 없습니다']);
  });

  it('예제에 화면이 없으면 코드가 있어도 알린다', () => {
    const codeOnly = DOC.replace(
      '<Canvas of={Stories.Variants} />',
      '```tsx\n### 코드 안의 제목\n<Canvas of={Stories.Variants} />\n```'
    );

    expect(check(codeOnly).problems).toEqual([
      'atoms/button: 예제 "종류"에 화면(<Canvas>)이 없습니다',
    ]);
  });

  it('소제목이 없는 예제 절은 절 전체를 예제 하나로 본다', () => {
    const single = DOC.replace('### 종류\n', '');

    expect(check(single).problems).toEqual([]);
    expect(check(single.replace('<Canvas of={Stories.Variants} />', '')).problems).toEqual([
      'atoms/button: "예제" 절에 화면(<Canvas>)이 없습니다',
    ]);
  });

  it('설명이 없는 속성을 부품 이름과 함께 알린다', () => {
    expect(check(DOC, { props: [{ name: 'asChild', description: '' }] }).problems).toEqual([
      'atoms/button: Button의 asChild 속성에 설명(/** */ 주석)이 없습니다',
    ]);
  });

  it('속성이 있는 부품에 속성 표가 없으면 알리고, 속성이 없는 부품에는 요구하지 않는다', () => {
    const withoutTable = DOC.replace('<ArgTypes of={Button} />', '`<div>`가 받는 속성을 받아요.');

    expect(check(withoutTable).problems).toEqual(['atoms/button: 속성 표(<ArgTypes>)가 없습니다']);
    expect(check(withoutTable, { props: [] }).problems).toEqual([]);
  });
});

describe('앱 쪽 부품 문서', () => {
  const checkApp = (mdx: string | null, path = 'shared/ui/elements/AsyncBoundary') =>
    checkStoryDocs({
      isApp: true,
      // 코드에만 @deprecated가 있다 - 공용 UI 부품이면 상태 태그와 어긋났다고 알린다
      components: [{ path, mdx, exports: [{ name: 'Button', deprecated: '지워요.', props: [] }] }],
    });
  const withoutA11y = DOC.replace('## 접근성\n\n- Tab 키로 초점이 와요.\n\n', '');

  it('"접근성" 절은 없어도 되고, 있으면 제자리에 있어야 한다', () => {
    expect(checkApp(withoutA11y).problems).toEqual([]);
    expect(checkApp(DOC).problems).toEqual([]);
    expect(checkApp(`${withoutA11y}\n## 접근성\n\n- Tab 키로 초점이 와요.\n`).problems).toEqual([
      'shared/ui/elements/AsyncBoundary: 절은 "쓰는 법 → 예제 → 가이드라인 → 접근성 → 속성" 순서여야 합니다(지금: 쓰는 법 → 예제 → 가이드라인 → 속성 → 접근성)',
    ]);
  });

  it('다른 절이 빠지면 알린다', () => {
    expect(checkApp(withoutA11y.replace('## 가이드라인\n', '')).problems).toEqual([
      'shared/ui/elements/AsyncBoundary: 절은 "쓰는 법 → 예제 → 가이드라인 → 속성" 순서여야 합니다(지금: 쓰는 법 → 예제 → 속성)',
    ]);
  });

  it('문서가 없으면 알리되, 자동 문서를 그대로 쓰는 DesignTokens는 세지 않는다', () => {
    expect(checkApp(null).problems).toEqual([
      'shared/ui/elements/AsyncBoundary: 옆에 부품 문서(.mdx)가 없습니다',
    ]);
    expect(checkApp(null, 'shared/ui/tokens/DesignTokens')).toEqual({ checked: 0, problems: [] });
  });
});

describe('폐기 예정 표시', () => {
  const checkStatus = (status: string | null, deprecated: Record<string, string | undefined>) =>
    checkStoryDocs({
      components: [
        {
          path: 'atoms/button',
          mdx: DOC,
          status,
          exports: Object.entries(deprecated).map(([name, text]) => ({
            name,
            deprecated: text,
            props: [],
          })),
        },
      ],
    }).problems;

  it('상태 태그가 deprecated이고 내보낸 부품마다 대신 쓸 것이 적혀 있으면 통과한다', () => {
    expect(
      checkStatus('deprecated', { Button: 'ActionButton을 써요.', ButtonIcon: '지워요.' })
    ).toEqual([]);
  });

  it('태그만 바꾸면 @deprecated가 빠진 부품을 알린다', () => {
    expect(
      checkStatus('deprecated', { Button: 'ActionButton을 써요.', ButtonIcon: undefined })
    ).toEqual([
      'atoms/button: 상태가 deprecated인데 ButtonIcon에 "@deprecated <대신 쓸 것>" 주석이 없습니다',
    ]);
  });

  it('@deprecated에 대신 쓸 것이 비어 있으면 알린다', () => {
    expect(checkStatus('deprecated', { Button: '' })).toEqual([
      'atoms/button: 상태가 deprecated인데 Button에 "@deprecated <대신 쓸 것>" 주석이 없습니다',
    ]);
  });

  it('코드에서 부품을 하나도 읽지 못하면 알린다', () => {
    expect(checkStatus('deprecated', {})).toEqual([
      'atoms/button: 코드에서 부품을 읽지 못했습니다(속성이 없는 부품에는 설명 주석이 있어야 합니다)',
    ]);
  });

  it.each(['ready', 'experimental', null])('코드에만 @deprecated를 적으면 알린다(%s)', (status) => {
    expect(checkStatus(status, { Button: 'ActionButton을 써요.', ButtonIcon: undefined })).toEqual([
      "atoms/button: Button에 @deprecated가 있는데 스토리의 상태 태그가 'deprecated'가 아닙니다",
    ]);
  });
});

describe('속성 표에 싣는 속성', () => {
  const isListed = (...fileNames: string[]) =>
    DOCGEN_OPTIONS.propFilter({
      declarations: fileNames.map((fileName) => ({ fileName, name: 'TypeLiteral' })),
    });

  it('부품이 정한 속성만 싣고 설치한 패키지에서 온 속성은 뺀다', () => {
    expect(isListed('/repo/packages/ui/src/atoms/button.tsx')).toBe(true);
    expect(isListed('/repo/node_modules/@types/react/index.d.ts')).toBe(false);
    expect(isListed()).toBe(false);
  });

  it('설치한 패키지의 속성을 부품이 다시 선언하면 싣는다', () => {
    expect(
      isListed('/repo/node_modules/@types/react/index.d.ts', '/repo/packages/ui/src/atoms/a.tsx')
    ).toBe(true);
  });
});
