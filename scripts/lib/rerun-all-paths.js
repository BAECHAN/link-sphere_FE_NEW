/**
 * 바뀌면 `pnpm test:related`가 관련 테스트만 고르지 않고 전체를 도는 경로(저장소 루트 기준).
 *
 * Vitest는 테스트가 import한 파일만 따라가므로, 설정·의존성·setup처럼 모든 테스트에 닿지만 import로 이어지지 않는 파일을
 * 여기 적는다. `src/mocks`는 setup이 불러오는 가짜 서버(MSW)라 응답을 바꾸면 어느 테스트든 달라질 수 있다.
 *
 * 쓰는 쪽(vitest.config.ts)이 절대경로로 바꿔 넘긴다. Vitest 기본값처럼 `**` + `/package.json`으로 적으면 `.claude/worktrees/`
 * 안에서는 하나도 맞지 않는다(점으로 시작하는 폴더, docs/CI-CHECK-GATE.md §9.11).
 */
export const RERUN_ALL_PATHS = [
  'package.json',
  'pnpm-lock.yaml',
  'vitest.config.ts',
  'vitest.unit.ts',
  'src/test/setup.ts',
  'src/mocks/**',
  'packages/ui/package.json',
  'packages/ui/vitest.config.ts',
  'packages/ui/src/test/setup.ts',
];
