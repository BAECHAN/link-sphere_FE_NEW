// `node scripts/check-changeset.js [기준 브랜치]` (= `pnpm check:changeset`, 기본 origin/main)
//   공용 UI 패키지(packages/ui)를 고친 PR에 changeset이 있는지 본다. CI는 PR을 연 계정을 PR_AUTHOR로 넘긴다.
//   로컬에서는 커밋한 뒤에 돌린다 - git이 모르는 새 파일은 세지 않는다.
//   판정 규칙은 lib/changeset-check.js, 왜 강제하는지는 docs/plans/2026-12-15-design-system-publish-3b.md.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkChangeset } from './lib/changeset-check.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = 'packages/ui/package.json';
const CHANGELOG = path.join(ROOT, 'packages/ui/CHANGELOG.md');

const base = process.argv[2] ?? 'origin/main';
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
const mergeBase = git('merge-base', base, 'HEAD').trim();
const planFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'changeset-')), 'plan.json');

// 고친 패키지가 있는데 changeset이 없으면 종료 코드 1로 끝나고 파일을 쓰지 않는다(@changesets/cli 3.2.0 dist/status.mjs)
const status = spawnSync(
  path.join(ROOT, 'node_modules/.bin/changeset'),
  ['status', `--since=${mergeBase}`, `--output=${planFile}`],
  { cwd: ROOT, encoding: 'utf8' }
);

const problems = checkChangeset({
  author: process.env.PR_AUTHOR,
  baseVersion: JSON.parse(git('show', `${mergeBase}:${MANIFEST}`)).version,
  version: JSON.parse(fs.readFileSync(path.join(ROOT, MANIFEST), 'utf8')).version,
  changelog: fs.existsSync(CHANGELOG) ? fs.readFileSync(CHANGELOG, 'utf8') : '',
  plan: status.status === 0 ? JSON.parse(fs.readFileSync(planFile, 'utf8')) : null,
});

if (problems.length > 0) {
  // 예외로 통과할 때는 changesets의 실패 문구가 헷갈리므로 막을 때만 보인다
  console.error(`${status.stdout}${status.stderr}`.trim());

  for (const problem of problems) {
    console.error(`✖ ${problem}`);
  }

  process.exit(1);
}

console.log('✔ 공용 UI changeset 확인 통과');
