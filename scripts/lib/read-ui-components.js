// 공용 UI 패키지의 부품마다 문서와 속성을 읽는다. 부품 문서를 검사하는 쪽(scripts/check-story-docs.js)과 글로 바꾸는 쪽
// (scripts/generate-ui-docs.js)이 같은 목록을 보게 한 곳에 둔다. 부품은 스토리 파일로 센다.
import fs from 'node:fs';
import path from 'node:path';
import { withCustomConfig } from 'react-docgen-typescript';
import { DOCGEN_OPTIONS } from './story-docs.js';
import { readStatus } from './story-status.js';

export const UI_SOURCE = 'packages/ui/src';
const STORY = '.stories.tsx';

/** 저장소 루트에서 부른다. 문서(.mdx)가 없는 부품은 `mdx`가 null이다 */
export function readUiComponents() {
  const names = fs
    .readdirSync(UI_SOURCE, { recursive: true })
    .filter((file) => file.endsWith(STORY))
    .map((file) => file.slice(0, -STORY.length).split(path.sep).join('/'))
    .sort();

  // 0개면 위반도 0건이라 통과로 보인다 - 패키지 경로가 바뀌어 대상을 못 찾은 것이니 실패로 알린다
  if (names.length === 0) {
    console.error(`${UI_SOURCE}에서 공용 UI 부품을 찾지 못했습니다.`);
    process.exit(1);
  }

  const parsed = withCustomConfig(
    path.resolve('.storybook/tsconfig.docgen.json'),
    DOCGEN_OPTIONS
  ).parse(names.map((name) => path.resolve(UI_SOURCE, `${name}.tsx`)));

  return names.map((name) => {
    const doc = path.join(UI_SOURCE, `${name}.mdx`);
    const story = fs.readFileSync(path.join(UI_SOURCE, `${name}${STORY}`), 'utf8');

    return {
      path: name,
      mdx: fs.existsSync(doc) ? fs.readFileSync(doc, 'utf8') : null,
      story,
      status: readStatus(story),
      exports: parsed
        .filter(({ filePath }) => path.resolve(filePath) === path.resolve(UI_SOURCE, `${name}.tsx`))
        .map(({ displayName, tags, props }) => ({
          name: displayName,
          // 부품에 적은 `@deprecated` 뒤의 글. 주석이 없으면 undefined다
          deprecated: tags?.deprecated,
          props: Object.values(props),
        })),
    };
  });
}
