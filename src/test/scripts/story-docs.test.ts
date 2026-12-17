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
