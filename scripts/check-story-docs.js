// `node scripts/check-story-docs.js`
//   공용 UI 패키지의 부품마다 문서(<부품>.mdx)가 있고 틀을 지켰는지, 문서가 쓰는 이름을 import했는지, 부품이 정한 속성에 설명이
//   있는지 본다.
//   부품은 스토리 파일로 센다. 판정 규칙은 lib/story-docs.js, 틀은 docs/FE-ARCHITECTURE.md §18 "부품 문서".
import fs from 'node:fs';
import path from 'node:path';
import { withCustomConfig } from 'react-docgen-typescript';
import { checkStoryDocs, DOCGEN_OPTIONS } from './lib/story-docs.js';

const SOURCE = 'packages/ui/src';
const STORY = '.stories.tsx';

const names = fs
  .readdirSync(SOURCE, { recursive: true })
  .filter((file) => file.endsWith(STORY))
  .map((file) => file.slice(0, -STORY.length).split(path.sep).join('/'))
  .sort();

// 0개면 위반도 0건이라 통과로 보인다 - 패키지 경로가 바뀌어 대상을 못 찾은 것이니 실패로 알린다
if (names.length === 0) {
  console.error(`${SOURCE}에서 공용 UI 부품을 찾지 못했습니다.`);
  process.exit(1);
}

const parsed = withCustomConfig(
  path.resolve('.storybook/tsconfig.docgen.json'),
  DOCGEN_OPTIONS
).parse(names.map((name) => path.resolve(SOURCE, `${name}.tsx`)));

const { checked, problems } = checkStoryDocs({
  components: names.map((name) => {
    const doc = path.join(SOURCE, `${name}.mdx`);

    return {
      path: name,
      mdx: fs.existsSync(doc) ? fs.readFileSync(doc, 'utf8') : null,
      exports: parsed
        .filter(({ filePath }) => path.resolve(filePath) === path.resolve(SOURCE, `${name}.tsx`))
        .map(({ displayName, props }) => ({ name: displayName, props: Object.values(props) })),
    };
  }),
});

if (problems.length > 0) {
  console.error(`공용 UI 부품 문서 문제 ${problems.length}건(${SOURCE}/ 아래 경로):`);

  for (const problem of problems) {
    console.error(`- ${problem}`);
  }

  process.exit(1);
}

console.log(`공용 UI 부품 문서 확인 통과(${checked}개)`);
