// `node scripts/check-story-status.js [Storybook 빌드 폴더]` (기본 storybook-static)
//   공용 UI 패키지 스토리마다 상태 태그(experimental·ready·deprecated)가 정확히 하나인지 본다.
//   `pnpm build-storybook` 뒤에 돌린다. 판정 규칙은 lib/story-status.js, 상태의 뜻은 docs/DESIGN-SYSTEM-PRINCIPLES.md §4.
import fs from 'node:fs';
import path from 'node:path';
import { checkStoryStatus, STATUS_TAGS } from './lib/story-status.js';

const indexFile = path.join(process.argv[2] ?? 'storybook-static', 'index.json');
const { checked, problems } = checkStoryStatus(JSON.parse(fs.readFileSync(indexFile, 'utf8')));

// 0개면 위반도 0건이라 통과로 보인다 - 패키지 경로가 바뀌어 대상을 못 찾은 것이니 실패로 알린다
if (checked === 0) {
  console.error(`${indexFile}에서 공용 UI 패키지 스토리를 찾지 못했습니다.`);
  process.exit(1);
}

if (problems.length > 0) {
  console.error(`상태 태그는 스토리마다 하나여야 합니다(${STATUS_TAGS.join('·')}).`);

  for (const problem of problems) {
    console.error(`- ${problem}`);
  }

  console.error("\n스토리 파일의 meta에 tags: ['autodocs', 'experimental']처럼 적습니다.");
  process.exit(1);
}

console.log(`상태 태그 확인 통과(공용 UI 패키지 스토리 ${checked}개)`);
