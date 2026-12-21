// `node scripts/check-story-docs.js`
//   스토리가 있는 부품마다 문서(<부품>.mdx)가 있고 틀을 지켰는지, 예제마다 설명과 화면이 있는지, 문서가 쓰는 이름을 import했는지,
//   부품이 정한 속성에 설명이 있는지 본다. 공용 UI 패키지는 폐기 예정 표시가 상태 태그와 코드에 함께 있는지도 본다.
//   부품은 스토리 파일로 센다. 판정 규칙은 lib/story-docs.js, 틀은 docs/FE-ARCHITECTURE.md §18 "부품 문서".
import { APP_SOURCE, readAppDocs, readUiComponents, UI_SOURCE } from './lib/read-ui-components.js';
import { checkStoryDocs } from './lib/story-docs.js';

const results = [
  { source: UI_SOURCE, ...checkStoryDocs({ components: readUiComponents() }) },
  { source: APP_SOURCE, ...checkStoryDocs({ components: readAppDocs(), isApp: true }) },
];

for (const { source, checked, problems } of results) {
  if (problems.length === 0) {
    console.log(`부품 문서 확인 통과(${source}/ 아래 ${checked}개)`);
    continue;
  }

  console.error(`부품 문서 문제 ${problems.length}건(${source}/ 아래 경로):`);

  for (const problem of problems) {
    console.error(`- ${problem}`);
  }

  process.exitCode = 1;
}
