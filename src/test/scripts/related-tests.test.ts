import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { jobsOf, readWorkflow } from '@/test/workflow-jobs';
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { RERUN_ALL_PATHS } from '../../../scripts/lib/rerun-all-paths.js';

const ROOT = path.resolve(__dirname, '../../..');

// 로컬(push·세션)은 바뀐 파일과 이어진 테스트만 돌고 나머지는 CI에 맡긴다(docs/CI-CHECK-GATE.md §9.11).
// CI까지 줄면 전체를 도는 곳이 없어지므로 두 쪽을 함께 묶어 본다.
describe('로컬은 관련 테스트만, 전체는 CI', () => {
  it.each([
    ['ci.yml', 'check'],
    ['deploy.yml', 'verify'],
  ])('%s의 %s 잡은 전체 단위 테스트를 돈다', (file, job) => {
    expect(jobsOf(readWorkflow(file)).get(job)).toMatch(/^ {8}run: pnpm test$/m);
  });

  it('pre-push 훅은 관련 테스트만 돈다', () => {
    const hook = readFileSync(path.join(ROOT, '.husky/scripts/pre-push'), 'utf8');
    const commands = hook.match(/^pnpm test\S*/gm);

    expect(commands).toEqual(['pnpm test:related']);
  });

  it('전체를 다시 돌릴 경로가 모두 실제로 있다(파일을 옮기면 조용히 안 맞게 된다)', () => {
    const missing = RERUN_ALL_PATHS.filter(
      (file) => !existsSync(path.join(ROOT, file.replace(/\/\*\*$/, '')))
    );

    expect(RERUN_ALL_PATHS.length).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });
});
