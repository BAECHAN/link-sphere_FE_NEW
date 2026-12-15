import {
  Controls,
  Description,
  Primary,
  Stories,
  Subtitle,
  Title,
  Unstyled,
  useOf,
} from '@storybook/addon-docs/blocks';
import { useTheme } from 'storybook/theming';
import { Badge } from '@baechan/ui/atoms/badge';

/**
 * 부품 문서 페이지. Storybook 기본 페이지(설치본 10.6.9 `@storybook/addon-docs/dist/blocks.js:7770`의 DocsPage)와 같은
 * 블록을 같은 순서로 두고, 제목 아래에 상태 배지만 더했다. 기본 페이지는 중간에 끼워 넣을 자리를 주지 않아 다시 조립한다.
 * 상태의 뜻과 여기 두기로 한 이유는 docs/DESIGN-SYSTEM-PRINCIPLES.md §4.
 */
export function StatusDocsPage() {
  const { preparedMeta, csfFile } = useOf('meta', ['meta']);
  // 문서 페이지의 바탕은 다크 토글과 상관없이 흰색이다. 우리 글자 색을 물려받으면 다크에서 흰 바탕에 흰 글자가 된다
  const { color } = useTheme();
  const isSingleStory = Object.keys(csfFile.stories).length === 1;

  return (
    <>
      <Title />
      {preparedMeta.tags.includes('experimental') ? (
        <Unstyled>
          <div className="mb-4 flex items-center gap-2">
            <Badge variant="secondary">Experimental</Badge>
            <span className="text-sm" style={{ color: color.defaultText }}>
              0.x 동안에는 속성과 모양이 바뀔 수 있어요.
            </span>
          </div>
        </Unstyled>
      ) : null}
      <Subtitle />
      <Description of="meta" />
      {isSingleStory ? <Description of="story" /> : null}
      <Primary />
      <Controls />
      {isSingleStory ? null : <Stories />}
    </>
  );
}
