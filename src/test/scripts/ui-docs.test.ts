import * as estree from 'prettier/plugins/estree';
import * as typescript from 'prettier/plugins/typescript';
import { format as formatCode } from 'prettier/standalone';
import { describe, expect, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 판정 규칙을 여기서 검증한다(선례: story-docs.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { buildUiDocs, renderStory } from '../../../scripts/lib/ui-docs.js';

const format = (code: string) =>
  formatCode(code, {
    parser: 'typescript',
    plugins: [typescript, estree],
    singleQuote: true,
    printWidth: 100,
  });

const VARIANT = {
  name: 'variant',
  type: { name: 'enum', value: [{ value: '"default"' }, { value: '"outline"' }] },
  required: false,
  defaultValue: { value: 'default' },
  description: '버튼의 종류를 정해요.\n한 화면에 `default`는 하나만 둬요.',
};
const LABEL = {
  name: 'label',
  type: { name: 'string' },
  required: true,
  defaultValue: null,
  description: '보일 글이에요.',
};
const BUTTON = { name: 'Button', props: [VARIANT, LABEL] };

const STORY = `import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Mail, Trash } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';

const meta = {
  title: 'Shared/UI/Atoms/Button',
  component: Button,
  args: { variant: 'default', label: '저장', onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

// 저장소 안 메모
const NAMES = ['가', '나']; // 줄 끝 메모

interface ItemProps {
  name: string;
}

function Item({ name }: ItemProps) {
  // 안쪽 메모
  return <li>{name}</li>;
}

function List() {
  const [names] = useState(NAMES);

  return (
    <ul>
      {/* 화면 안 메모 */}
      {names.map((name) => (
        <Item key={name} name={name} />
      ))}
      <a href="https://example.com">주소</a>
    </ul>
  );
}

export const Default: Story = {};

export const Outline: Story = {
  args: {
    variant: 'outline',
    label: undefined,
    // 메모
    'aria-label': '메일 "보내기"',
    disabled: true,
    children: <Mail />,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeVisible();
  },
};

export const Group: Story = {
  args: {
    children: (
      <>
        <Mail /> 메일
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div className="group">
        <Story />
      </div>
    ),
  ],
};

export const Spread: Story = {
  args: { variant: 'outline' },
  render: (args) => (
    <Button variant="ghost" {...args} label="나중에">
      <Trash /> {args.label}
    </Button>
  ),
};

export const SpreadDefault: Story = {
  render: (args) => (
    <Button variant="ghost" {...args}>
      {args.variant}
    </Button>
  ),
};

export const Local: Story = {
  render: () => <List />,
};
`;

const render = (name: string) => renderStory(STORY, name, { components: [BUTTON], format });

describe('스토리를 옮겨 쓸 수 있는 코드로 바꾸기', () => {
  it('속성만 적은 스토리는 부품을 쓰는 코드로 풀고, 기본값과 테스트용 함수는 남기지 않는다', async () => {
    expect(await render('Default')).toBe(`import { Button } from '@baechan/ui/atoms/button';

<Button label="저장" onClick={() => {}} />;`);
  });

  it('스토리의 속성이 파일의 기본 속성을 이기고, 일부러 비운 속성은 빠진다', async () => {
    expect(await render('Outline')).toBe(`import { Mail } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';

<Button variant="outline" onClick={() => {}} aria-label={'메일 "보내기"'} disabled>
  <Mail />
</Button>;`);
  });

  it('스토리에 두른 바깥 틀을 함께 적고, 여러 요소를 묶은 빈 태그는 푼다', async () => {
    expect(await render('Group')).toBe(`import { Mail } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';

<div className="group">
  <Button label="저장" onClick={() => {}}>
    <Mail /> 메일
  </Button>
</div>;`);
  });

  it('{...args}는 속성으로 풀고, 같은 속성은 뒤에 적은 것이 이긴다', async () => {
    expect(await render('Spread')).toBe(`import { Trash } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';

<Button variant="outline" onClick={() => {}} label="나중에">
  <Trash /> {'저장'}
</Button>;`);
  });

  it('{...args}의 기본값은 적지 않지만 앞에 적은 같은 속성은 이긴다', async () => {
    expect(await render('SpreadDefault')).toBe(`import { Button } from '@baechan/ui/atoms/button';

<Button label="저장" onClick={() => {}}>
  {'default'}
</Button>;`);
  });

  it('예제 부품은 그 부품이 쓰는 것까지 원본 순서로 넣고 주석을 뺀다', async () => {
    expect(await render('Local')).toBe(`import { useState } from 'react';

const NAMES = ['가', '나'];

interface ItemProps {
  name: string;
}

function Item({ name }: ItemProps) {
  return <li>{name}</li>;
}

function List() {
  const [names] = useState(NAMES);

  return (
    <ul>
      {names.map((name) => (
        <Item key={name} name={name} />
      ))}
      <a href="https://example.com">주소</a>
    </ul>
  );
}

<List />;`);
  });

  it('없는 스토리면 실패한다', async () => {
    await expect(render('Missing')).rejects.toThrow('스토리 Missing을(를) 찾지 못했습니다');
  });

  it('옮길 수 없는 render면 실패한다', async () => {
    const source = STORY.replace('render: () => <List />', 'render: () => { return <List />; }');

    await expect(renderStory(source, 'Local', { components: [BUTTON], format })).rejects.toThrow(
      '바로 돌려주는 화살표 함수'
    );
  });
});

const MDX = `import { ArgTypes, Canvas, Meta } from '@storybook/addon-docs/blocks';
import {
  Button,
} from './button';
import * as ButtonStories from './button.stories';

<Meta of={ButtonStories} />

# Button

<ComponentStatus />

누르면 동작하는 [버튼](#쓰는-법)이에요. \`<button>\`을 그려요.

<Canvas
  of={ButtonStories.Default}
  story={{ inline: false, height: '360px' }}
/>

## 쓰는 법

\`\`\`tsx
import { Button } from '@baechan/ui/atoms/button';

<Button label="저장" />;
\`\`\`

묶음은 [Group](?path=/docs/shared-ui-elements-form-group--docs)을 써요.

## 속성

<ArgTypes of={Button} />
`;

const GROUP = {
  path: 'elements/form/Group',
  mdx: '# Group\n\n[Button](?path=/docs/shared-ui-atoms-button--docs)을 묶어요. 둘 이상일 때 써요.\n',
  story: STORY.replace('Shared/UI/Atoms/Button', 'Shared/UI/Elements/Form/Group'),
  exports: [],
};

const TOKENS = [
  {
    id: 'color.bg.warning-solid',
    group: 'color',
    name: 'bg-warning-solid',
    cssVar: '--bui-color-bg-warning-solid',
    description: '주의 채움. 값을 정한 근거는 따로 있다.',
  },
  {
    id: 'color.stroke.neutral-weak',
    group: 'color',
    name: 'stroke-neutral-weak',
    cssVar: '--bui-color-stroke-neutral-weak',
    description: '구분선.',
  },
  { id: 'palette.white', group: 'palette', name: 'white', cssVar: '--white', description: null },
];

const build = (mdx = MDX) =>
  buildUiDocs({
    components: [{ path: 'atoms/button', mdx, story: STORY, exports: [BUTTON] }, GROUP],
    readme: '# 시작하기\n',
    publicPaths: ['./atoms/*', './lib/toast/toast'],
    tokens: TOKENS,
    format,
  });

describe('부품 문서를 AI가 읽을 글로 바꾸기', () => {
  it('미리보기는 코드로, 속성 표는 표로, 부품 링크는 상대 경로로 바꾸고 나머지 글은 그대로 둔다', async () => {
    const files = await build();

    expect(files.get('atoms/button.md')).toBe(`# Button

누르면 동작하는 [버튼](#쓰는-법)이에요. \`<button>\`을 그려요.

\`\`\`tsx
import { Button } from '@baechan/ui/atoms/button';

<Button label="저장" onClick={() => {}} />;
\`\`\`

## 쓰는 법

\`\`\`tsx
import { Button } from '@baechan/ui/atoms/button';

<Button label="저장" />;
\`\`\`

묶음은 [Group](../elements/form/Group.md)을 써요.

## 속성

| 속성 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| \`variant\` | \`"default" \\| "outline"\` | \`default\` | 버튼의 종류를 정해요. 한 화면에 \`default\`는 하나만 둬요. |
| \`label\` (필수) | \`string\` | - | 보일 글이에요. |
`);
    expect(files.get('elements/form/Group.md')).toContain('[Button](../../atoms/button.md)');
  });

  it('목차에 부품마다 링크와 소개 첫 문장을 적는다', async () => {
    const files = await build();

    expect([...files.keys()]).toEqual([
      'llms.txt',
      'getting-started.md',
      'colors.md',
      'atoms/button.md',
      'elements/form/Group.md',
    ]);
    expect(files.get('llms.txt')).toContain(
      '- [Button](atoms/button.md): 누르면 동작하는 버튼이에요.\n'
    );
    expect(files.get('llms.txt')).toContain(
      '- [Group](elements/form/Group.md): Button을 묶어요.\n'
    );
    expect(files.get('getting-started.md')).toBe('# 시작하기\n');
  });

  it('색 이름 목록에는 의미 색만 클래스 이름과 쓰는 곳 한 문장으로 적는다', async () => {
    const colors = (await build()).get('colors.md');

    expect(colors?.split('\n').filter((line) => line.startsWith('| `'))).toEqual([
      '| `bg-bg-warning-solid` | `--bui-color-bg-warning-solid` | 주의 채움. |',
      '| `border-stroke-neutral-weak` | `--bui-color-stroke-neutral-weak` | 구분선. |',
    ]);
  });

  it.each([
    [
      '모르는 태그',
      '<Story of={ButtonStories.Default} />',
      '글로 바꾸지 못한 것이 남았습니다: <Story',
    ],
    ['문서 안의 식', '지금은 {version} 버전이에요.', '글로 바꾸지 못한 것이 남았습니다: {version'],
    [
      '없는 스토리',
      '<Canvas of={ButtonStories.Missing} />',
      '스토리 Missing을(를) 찾지 못했습니다',
    ],
    ['없는 부품의 속성', '<ArgTypes of={Missing} />', 'Missing의 속성을 찾지 못했습니다'],
    [
      '없는 부품으로 가는 링크',
      '[Missing](?path=/docs/shared-ui-atoms-missing--docs)을 봐요.',
      '풀리지 않은 링크가 있습니다: ?path=/docs/shared-ui-atoms-missing--docs',
    ],
    ['저장소 안 문서', '자세한 것은 docs/DESIGN-SYSTEM.md를 봐요.', '저장소 안 문서를 가리킵니다'],
    [
      '밖에 닫힌 경로',
      "```tsx\nimport { TIMING } from '@baechan/ui/lib/config/timing';\n```",
      '쓸 수 없는 경로입니다: @baechan/ui/lib/config/timing',
    ],
    [
      '테스트 코드',
      "```tsx\nimport { expect } from 'storybook/test';\n```",
      '쓸 수 없는 경로입니다: storybook/test',
    ],
  ])('%s이(가) 있으면 어느 문서인지 알리며 실패한다', async (_, line, message) => {
    const failure = build(`${MDX}\n${line}\n`);

    await expect(failure).rejects.toThrow(message);
    await expect(failure).rejects.toThrow('atoms/button: ');
  });

  it('전체 주소로 적은 링크와 열린 경로는 통과한다', async () => {
    const files = await build(`${MDX}
[MDN](https://developer.mozilla.org/en-US/docs/Web/CSS)을 봐요.

\`\`\`tsx
import { toast } from '@baechan/ui/lib/toast/toast';
\`\`\`
`);

    expect(files.get('atoms/button.md')).toContain('developer.mozilla.org');
  });

  describe('상태', () => {
    const buildWith = (
      status: string,
      { deprecated, label = LABEL }: { deprecated?: string; label?: typeof LABEL } = {}
    ) =>
      buildUiDocs({
        components: [
          {
            path: 'atoms/button',
            mdx: MDX,
            story: STORY,
            status,
            exports: [{ name: 'Button', deprecated, props: [VARIANT, label] }],
          },
          GROUP,
        ],
        readme: '# 시작하기\n',
        publicPaths: ['./atoms/*', './lib/toast/toast'],
        tokens: TOKENS,
        format,
      });

    it('Ready는 아무것도 덧붙이지 않는다', async () => {
      expect(await buildWith('ready')).toEqual(await build());
    });

    it('실험 부품은 제목 아래와 목차에 약속 밖이라는 것을 적는다', async () => {
      const files = await buildWith('experimental');

      expect(files.get('atoms/button.md')).toMatch(
        /^# Button\n\n> \*\*Experimental\*\*: 아직 써 보는 중이에요\. .+\n\n누르면 동작하는/
      );
      expect(files.get('llms.txt')).toContain(
        '- [Button](atoms/button.md) (Experimental): 누르면 동작하는 버튼이에요.\n'
      );
    });

    it('폐기 예정 부품은 대신 쓸 것까지 적는다', async () => {
      const files = await buildWith('deprecated', { deprecated: 'ActionButton을 써요.' });

      expect(files.get('atoms/button.md')).toMatch(
        /^# Button\n\n> \*\*Deprecated\*\*: 새로 쓰지 마세요\. .+ ActionButton을 써요\.\n\n누르면 동작하는/
      );
      expect(files.get('llms.txt')).toContain('- [Button](atoms/button.md) (Deprecated): ');
    });

    it('대신 쓸 것이 여러 줄이어도 목차에는 소개 글을 적는다', async () => {
      const files = await buildWith('deprecated', {
        deprecated: 'ActionButton을 써요.\n아이콘은 자식으로 넣어요.',
      });

      expect(files.get('atoms/button.md')).toContain(
        'ActionButton을 써요. 아이콘은 자식으로 넣어요.\n\n누르면'
      );
      expect(files.get('llms.txt')).toContain('(Deprecated): 누르면 동작하는 버튼이에요.\n');
    });

    it('폐기 예정 속성은 속성 표에 드러난다', async () => {
      const files = await buildWith('ready', {
        label: { ...LABEL, description: '보일 글이에요.\n@deprecated children을 써요.' },
      });

      expect(files.get('atoms/button.md')).toContain(
        '| 보일 글이에요. **폐기 예정**: children을 써요. |'
      );
    });
  });
});
