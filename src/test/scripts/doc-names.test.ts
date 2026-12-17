import { describe, expect, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 판정 규칙을 여기서 검증한다(선례: story-status.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { checkDocNames, findRemovedNames, isLivingDoc } from '../../../scripts/lib/doc-names.js';

type Input = Parameters<typeof checkDocNames>[0];

const SOURCES: Record<string, string> = {
  'src/features/post/update/ui/UpdatePostForm.tsx':
    'export function UpdatePostForm() { const { showUrlChangedNotice } = useUpdatePost(); }',
  'src/features/post/update/hooks/useUpdatePost.ts':
    'export const useUpdatePost = () => { const isUrlChanged = true; return AuthUtil.restoreAuth(); };',
  'src/entities/a/config.ts': 'export const FIRST_LIMIT = 1;',
  'src/entities/b/config.ts': 'export const SECOND_LIMIT = 2;',
};

/** 문서 하나를 검사해 어긋난 짝만 `줄 파일 이름`으로 돌려준다 */
function staleIn(markdown: string, options: Partial<Input> = {}) {
  const { stale } = checkDocNames({
    docs: [{ path: 'docs/POST.md', markdown }],
    files: Object.keys(SOURCES),
    readFile: (path) => SOURCES[path] ?? '',
    exceptions: [],
    ...options,
  });

  return stale.map(({ line, file, name }) => `${line} ${file} ${name}`);
}

describe('문서에 적힌 "파일의 이름" 짝 검사', () => {
  it('그 파일에 이름이 있으면 통과한다', () => {
    expect(staleIn('`useUpdatePost.ts`의 `isUrlChanged`')).toEqual([]);
  });

  it('그 파일에 없는 이름을 줄 번호와 함께 알린다', () => {
    expect(staleIn('안내 문구\n\n(`UpdatePostForm.tsx`의 `isTitleCleared`)')).toEqual([
      '3 UpdatePostForm.tsx isTitleCleared',
    ]);
  });

  it('다른 파일로 옮긴 이름이면 지금 있는 파일을 알려 준다', () => {
    const { stale } = checkDocNames({
      docs: [{ path: 'docs/POST.md', markdown: '`UpdatePostForm.tsx`의 `isUrlChanged`' }],
      files: Object.keys(SOURCES),
      readFile: (path) => SOURCES[path] ?? '',
      exceptions: [],
    });

    expect(stale).toEqual([
      {
        doc: 'docs/POST.md',
        line: 1,
        file: 'UpdatePostForm.tsx',
        name: 'isUrlChanged',
        foundIn: ['src/features/post/update/hooks/useUpdatePost.ts'],
      },
    ]);
  });

  it('가운뎃점으로 이어 적은 이름을 모두 본다', () => {
    expect(staleIn('`UpdatePostForm.tsx`의 `isUrlChanged`·`isTitleCleared`')).toHaveLength(2);
    expect(staleIn('`UpdatePostForm.tsx`의 `isUrlChanged`·\n  `isTitleCleared`')).toHaveLength(2);
  });

  it('쉼표 뒤의 이름은 다른 항목일 수 있어 보지 않는다', () => {
    expect(
      staleIn('`config.ts`의 `FIRST_LIMIT`, `TEXTS.auth.password.requirements`)를 함께 고친다')
    ).toEqual([]);
  });

  it('한 문장에 짝이 이어지면 뒤의 짝도 본다', () => {
    expect(
      staleIn('`UpdatePostForm.tsx`의 `showUrlChangedNotice`, `useUpdatePost.ts`의 `goneName`')
    ).toEqual(['1 useUpdatePost.ts goneName']);
  });

  it.each(['에서', '에 있는', '안의', '에'])('"파일%s 이름"으로 적어도 본다', (joint) => {
    expect(staleIn(`\`useUpdatePost.ts\`${joint} \`goneName\``)).toHaveLength(1);
  });

  it('점으로 이은 이름은 조각이 모두 있어야 통과한다', () => {
    expect(staleIn('`useUpdatePost.ts`의 `AuthUtil.restoreAuth()`')).toEqual([]);
    expect(staleIn('`useUpdatePost.ts`의 `AuthUtil.isTokenExpired(token)`')).toEqual([
      '1 useUpdatePost.ts AuthUtil.isTokenExpired',
    ]);
  });

  it('이름의 일부만 겹치면 있는 것으로 치지 않는다', () => {
    expect(staleIn('`useUpdatePost.ts`의 `UrlChanged`')).toHaveLength(1);
  });

  it('경로·줄 번호·링크로 적은 파일도 본다', () => {
    expect(staleIn('`post/update/hooks/useUpdatePost.ts:12-20`의 `goneName`')).toHaveLength(1);
    expect(
      staleIn(
        '[`useUpdatePost.ts`](../src/features/post/update/hooks/useUpdatePost.ts)의 `goneName`'
      )
    ).toHaveLength(1);
  });

  it('같은 이름의 파일이 여럿이면 하나에만 있어도 통과한다', () => {
    expect(staleIn('`config.ts`의 `SECOND_LIMIT`')).toEqual([]);
    expect(staleIn('`config.ts`의 `THIRD_LIMIT`')).toHaveLength(1);
    expect(staleIn('`a/config.ts`의 `SECOND_LIMIT`')).toHaveLength(1);
  });

  it('코드 블록, 저장소에 없는 파일, 파일 이름끼리의 짝은 보지 않는다', () => {
    expect(staleIn('```ts\n// `useUpdatePost.ts`의 `goneName`\n```')).toEqual([]);
    expect(staleIn('`CommentService.kt`의 `goneName`, `retryer.js`의 `canContinue`')).toEqual([]);
    expect(staleIn('`useUpdatePost.ts`의 `UpdatePostForm.tsx`')).toEqual([]);
  });

  it('예외로 적은 짝은 통과하고, 쓰이지 않는 예외는 알린다', () => {
    const used = {
      doc: 'docs/POST.md',
      file: 'UpdatePostForm.tsx',
      name: 'isTitleCleared',
      reason: '지운 경위',
    };
    const unused = { ...used, name: 'neverWritten' };
    const result = checkDocNames({
      docs: [
        { path: 'docs/POST.md', markdown: '`UpdatePostForm.tsx`의 `isTitleCleared`를 지웠다' },
      ],
      files: Object.keys(SOURCES),
      readFile: (path) => SOURCES[path] ?? '',
      exceptions: [used, unused],
    });

    expect(result).toEqual({ stale: [], unusedExceptions: [unused] });
  });

  it('예외는 적어 둔 문서에서만 통한다', () => {
    const exception = {
      doc: 'docs/BOOKMARK.md',
      file: 'UpdatePostForm.tsx',
      name: 'isTitleCleared',
      reason: '다른 문서',
    };

    expect(
      staleIn('`UpdatePostForm.tsx`의 `isTitleCleared`', { exceptions: [exception] })
    ).toHaveLength(1);
  });
});

describe('diff에서 지운 이름 찾기', () => {
  const diffOf = (path: string, ...lines: string[]) =>
    [`--- a/${path}`, `+++ b/${path}`, '@@ -1 +1 @@', ...lines].join('\n');

  it('지운 함수·상수·타입 중 코드 어디에도 없는 이름만 돌려준다', () => {
    const diff = diffOf(
      'src/shared/a.ts',
      '-export const removedConst = 1;',
      '-async function removedFunction() {',
      '-  const removedLocal = 2;',
      '-  static removedMethod(value: string) {',
      '-export type MovedType = string;'
    );

    expect(findRemovedNames({ diff, code: 'export type MovedType = string;' })).toEqual([
      'removedConst',
      'removedFunction',
      'removedLocal',
      'removedMethod',
    ]);
  });

  it('더 긴 이름의 일부로만 남아 있으면 없어진 것으로 본다', () => {
    const diff = diffOf('src/shared/a.ts', '-const isOpen = 1;');

    expect(findRemovedNames({ diff, code: 'const isOpenNow = 1;' })).toEqual(['isOpen']);
  });

  it('한 단어 이름, 더한 줄, 선언이 아닌 줄은 보지 않는다', () => {
    const diff = diffOf(
      'src/shared/a.ts',
      '-export type Post = string;',
      '+const addedName = 1;',
      '-  callSomething();'
    );

    expect(findRemovedNames({ diff, code: '' })).toEqual([]);
  });

  it('화면 문구 파일에서는 지운 키도 본다', () => {
    const line = "-      accountCreated: '가입을 완료했어요.',";

    expect(
      findRemovedNames({ diff: diffOf('src/shared/config/texts.ts', line), code: '' })
    ).toEqual(['accountCreated']);
    expect(findRemovedNames({ diff: diffOf('src/shared/a.ts', line), code: '' })).toEqual([]);
  });
});

describe('지금 코드와 맞아야 하는 문서', () => {
  it.each([
    'README.md',
    'docs/POST.md',
    '.claude/CLAUDE.md',
    '.claude/skills/motion-ux/SKILL.md',
    '.claude/rules/docs-format.md',
  ])('%s는 검사한다', (path) => {
    expect(isLivingDoc(path)).toBe(true);
  });

  it.each([
    'CHANGELOG.md',
    'docs/DECISIONS.md',
    'docs/DECISIONS-INDEX.md',
    'docs/HISTORY.md',
    'docs/PLANS-INDEX.md',
    'docs/plans/2026-11-10-back-navigation-standard.md',
  ])('당시 기록인 %s는 검사하지 않는다', (path) => {
    expect(isLivingDoc(path)).toBe(false);
  });
});
