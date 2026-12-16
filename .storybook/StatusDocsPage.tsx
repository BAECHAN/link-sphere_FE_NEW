import {
  Controls,
  Description,
  Primary,
  Stories,
  Subtitle,
  Title,
  useOf,
} from '@storybook/addon-docs/blocks';
import { ComponentStatus } from './ComponentStatus';

/**
 * 아직 문서(MDX)를 쓰지 않은 부품의 자동 문서 페이지. Storybook 기본 페이지(설치본 10.6.9
 * `@storybook/addon-docs/dist/blocks.js:7770`의 DocsPage)와 같은 블록을 같은 순서로 두고, 제목 아래에 상태 배지만 더했다.
 * 기본 페이지는 중간에 끼워 넣을 자리를 주지 않아 다시 조립한다.
 */
export function StatusDocsPage() {
  const { csfFile } = useOf('meta', ['meta']);
  const isSingleStory = Object.keys(csfFile.stories).length === 1;

  return (
    <>
      <Title />
      <ComponentStatus />
      <Subtitle />
      <Description of="meta" />
      {isSingleStory ? <Description of="story" /> : null}
      <Primary />
      <Controls />
      {isSingleStory ? null : <Stories />}
    </>
  );
}
