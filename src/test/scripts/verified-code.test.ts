import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import {
  IGNORED_PATHS,
  artifactNameOf,
  findTrustedRecord,
  fingerprintOf,
} from '../../../scripts/lib/verified-code.js';

const REPOSITORY_ID = 100;

/** `git ls-tree -r -z HEAD`의 출력을 흉내 낸다 */
function treeOf(files: Record<string, string>, mode = '100644'): string {
  return Object.entries(files)
    .map(([file, hash]) => `${mode} blob ${hash}\t${file}\0`)
    .join('');
}

const BASE = { 'docs/HISTORY.md': 'h1', 'src/main.tsx': 'm1', '문서/이름 띄움.md': 'k1' };

describe('fingerprintOf', () => {
  it('같은 파일이면 같은 지문이다', () => {
    expect(fingerprintOf(treeOf(BASE))).toBe(fingerprintOf(treeOf({ ...BASE })));
  });

  it.each([
    ['내용이 바뀐 파일', treeOf({ ...BASE, 'src/main.tsx': 'm2' })],
    ['더해진 파일', treeOf({ ...BASE, 'src/new.ts': 'n1' })],
    ['없어진 파일', treeOf({ 'docs/HISTORY.md': 'h1', 'src/main.tsx': 'm1' })],
    [
      '이름만 바뀐 파일',
      treeOf({ 'docs/HISTORY.md': 'h1', 'src/app.tsx': 'm1', '문서/이름 띄움.md': 'k1' }),
    ],
    ['바뀐 실행 권한', treeOf(BASE, '100755')],
    ['이름 끝이 HISTORY.md인 다른 파일', treeOf({ ...BASE, 'src/docs/HISTORY.md': 'x1' })],
  ])('%s이 있으면 지문이 다르다', (_, tree) => {
    expect(fingerprintOf(tree)).not.toBe(fingerprintOf(treeOf(BASE)));
  });

  it('히스토리 봇이 고치는 파일만 다르면 같은 지문이다', () => {
    expect(fingerprintOf(treeOf({ ...BASE, 'docs/HISTORY.md': 'h2' }))).toBe(
      fingerprintOf(treeOf(BASE))
    );
  });

  it('파일 목록이 비면 던진다(빈 지문끼리 같다고 보지 않는다)', () => {
    expect(() => fingerprintOf('')).toThrow();
  });
});

describe('findTrustedRecord', () => {
  const name = artifactNameOf('abc');
  const record = {
    name,
    expired: false,
    workflow_run: { id: 1, head_repository_id: REPOSITORY_ID },
  };

  it('이 저장소의 실행이 올린 기록을 찾는다', () => {
    expect(findTrustedRecord([record], name, REPOSITORY_ID)).toBe(record);
  });

  it.each([
    ['기록이 없으면', []],
    ['만료됐으면', [{ ...record, expired: true }]],
    ['fork의 실행이 올렸으면', [{ ...record, workflow_run: { id: 1, head_repository_id: 999 } }]],
    ['어느 실행인지 모르면', [{ ...record, workflow_run: null }]],
    ['이름이 다르면', [{ ...record, name: artifactNameOf('abcd') }]],
  ])('%s 믿지 않는다', (_, artifacts) => {
    expect(findTrustedRecord(artifacts, name, REPOSITORY_ID)).toBeUndefined();
  });
});

// 지문에서 빼는 파일이 재검사 대상이면, 그 파일의 문제를 아무도 보지 않은 채 배포된다
it('지문에서 빼는 파일은 서식 검사도 보지 않는 파일이다', () => {
  const ignored = readFileSync(path.resolve(__dirname, '../../../.prettierignore'), 'utf8')
    .split('\n')
    .map((line) => line.trim());

  for (const file of IGNORED_PATHS) {
    expect(ignored).toContain(file);
  }
});
