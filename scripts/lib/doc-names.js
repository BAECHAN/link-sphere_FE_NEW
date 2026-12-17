// 문서에 적힌 코드 이름이 실제 코드와 맞는지 판정한다(scripts/check-docs.js와 scripts/check-doc-drift.js가 쓴다).
// 판정만 떼어 단위 테스트로 고정한다(src/test/scripts/doc-names.test.ts). 파일 읽기와 git 실행은 부르는 쪽이 한다.
//
// 문서의 모든 이름을 보지 않는 이유: 2026-12-17에 재 보니 코드에 없는 이름 230곳이 대부분 외부 라이브러리 이름이거나
// "예전 이름은 X였다"는 기록이었다. 파일과 짝지어 적은 이름만 보면 거짓 경보가 적다(docs/CI-CHECK-GATE.md §9.10).
//
// 한계: 그 파일에 같은 단어가 있는지만 본다. 이름은 그대로인데 동작이 바뀐 서술과 주석에만 남은 이름은 잡지 못한다.

/**
 * 짝이 어긋나도 맞는 글. 지운 경위를 적은 글이나 외부 저장소·도구를 설명한 글만 적는다.
 * 문서에서 그 글이 없어지면 검사가 실패해 여기서도 지우게 한다.
 */
export const DOC_NAME_EXCEPTIONS = [
  {
    doc: 'docs/AUTH.md',
    file: 'ProtectedRoute.tsx',
    name: 'isVerifying',
    reason: '상태를 지운 경위',
  },
  {
    doc: 'docs/BOOKMARK.md',
    file: 'entities/bookmark/folder/config/bookmark-folder.const.ts',
    name: 'MIN_BOOKMARK_FOLDER_COUNT_TO_SHOW_RECENT',
    reason: '상수를 지운 경위',
  },
  {
    doc: 'docs/OPENAPI-CODEGEN.md',
    file: 'post.dto.ts',
    name: 'PostListResponse.content',
    reason: 'override를 지운 경위',
  },
  {
    doc: 'docs/DESIGN-SYSTEM-PRINCIPLES.md',
    file: 'ActionButton.tsx',
    name: 'clsx',
    reason: '당근 SEED 저장소의 파일',
  },
  {
    doc: 'docs/DESIGN-SYSTEM-PRINCIPLES.md',
    file: 'package.json',
    name: 'workspaces',
    reason: 'dependency-cruiser가 읽는 필드 설명',
  },
];

const LIVING_DOC =
  /^(README\.md|\.claude\/CLAUDE\.md|\.claude\/(commands|skills|rules)\/.+\.md|docs\/[^/]+\.md)$/;

/** 당시 이름을 그대로 두는 기록과, 그 기록의 제목으로 만든 색인 */
const FROZEN_DOCS = new Set([
  'docs/DECISIONS.md',
  'docs/DECISIONS-INDEX.md',
  'docs/HISTORY.md',
  'docs/PLANS-INDEX.md',
]);

/** 지금 코드와 맞아야 하는 문서인가 */
export function isLivingDoc(path) {
  return LIVING_DOC.test(path) && !FROZEN_DOCS.has(path);
}

const IDENTIFIER = '[A-Za-z_$][\\w$]*';
const FILE_NAME = '[\\w@./-]+\\.(?:tsx?|m?js|cjs|css|json|ya?ml)';

// `파일` · `파일:줄` · [`파일`](링크)
const FILE_PART = `\\[?\`(${FILE_NAME})(?::[\\d-]+)?\`(?:\\]\\([^)]*\\))?`;
// `이름` · `이름.이름` · `이름(인자)`. 파일 이름은 이름으로 보지 않는다 - 이어 적은 다음 짝의 파일일 수 있다
const NOT_FILE_NAME = '(?![\\w$.]+\\.(?:tsx?|m?js|cjs|css|json|ya?ml|md|kt)`)';
const NAME_PART = `\`${NOT_FILE_NAME}(${IDENTIFIER}(?:\\.${IDENTIFIER})*)(?:\\([^\`]*\\))?\``;
// `·`로 이은 이름만 같은 파일의 이름으로 본다. 쉼표는 다른 항목으로 넘어갈 때도 써서 거짓 경보가 난다
const ONE_NAME = NAME_PART.replace(`(${IDENTIFIER}`, `(?:${IDENTIFIER}`);
const NAME_LIST = `${ONE_NAME}(?:\\s*·\\s*${ONE_NAME})*`;
const PAIR = new RegExp(`${FILE_PART}(?:의|에서|에 있는|안의|에)\\s+(${NAME_LIST})`, 'g');

/** 코드 블록을 빈 줄로 바꾼다. 줄 번호는 그대로다 */
function blankFences(markdown) {
  let inFence = false;

  return markdown
    .split('\n')
    .map((line) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;

        return '';
      }

      return inFence ? '' : line;
    })
    .join('\n');
}

/** 문서에서 "`파일`의 `이름`" 짝을 모두 찾는다 */
function findNamePairs(markdown) {
  const text = blankFences(markdown);

  return [...text.matchAll(PAIR)].flatMap((match) => {
    const [, file, names] = match;
    const line = text.slice(0, match.index).split('\n').length;

    return [...names.matchAll(new RegExp(NAME_PART, 'g'))].map(([, name]) => ({
      line,
      file,
      name,
    }));
  });
}

/** 단어 그대로 있는가. `isOpenNow`는 `isOpen`으로 치지 않는다 */
function hasWord(text, word) {
  return new RegExp(`(?<![\\w$-])${word.replaceAll('$', '\\$')}(?![\\w$-])`).test(text);
}

function hasName(text, name) {
  return name.split('.').every((part) => hasWord(text, part));
}

/** 이름이 옮겨 간 곳을 알려 줄 때 찾는 파일 */
const isAppSource = (path) =>
  /^(src|packages\/ui\/src)\/.+\.(tsx?|css)$/.test(path) && !/\.(test|stories|gen)\./.test(path);

const MAX_FOUND_IN = 3;

/**
 * 어긋난 짝과 쓰이지 않는 예외를 돌려준다. 저장소에 없는 파일(백엔드·라이브러리)은 확인할 수 없어 건너뛴다.
 */
export function checkDocNames({ docs, files, readFile, exceptions }) {
  const stale = [];
  const usedExceptions = new Set();

  for (const { path: doc, markdown } of docs) {
    for (const { line, file, name } of findNamePairs(markdown)) {
      const candidates = files.filter((path) => path === file || path.endsWith(`/${file}`));

      if (candidates.length === 0 || candidates.some((path) => hasName(readFile(path), name))) {
        continue;
      }

      const exception = exceptions.find(
        (entry) => entry.doc === doc && entry.file === file && entry.name === name
      );

      if (exception) {
        usedExceptions.add(exception);
        continue;
      }

      const foundIn = files
        .filter((path) => isAppSource(path) && hasName(readFile(path), name))
        .slice(0, MAX_FOUND_IN);

      stale.push({ doc, line, file, name, foundIn });
    }
  }

  return { stale, unusedExceptions: exceptions.filter((entry) => !usedExceptions.has(entry)) };
}

const REMOVED_DECLARATION = new RegExp(
  `^-\\s*(?:export\\s+)?(?:default\\s+)?(?:async\\s+)?(?:const|let|function|type|interface|class|enum|static)\\s+(?:async\\s+)?(${IDENTIFIER})`
);
const REMOVED_KEY = new RegExp(`^-\\s+(${IDENTIFIER}):`);
const TEXTS_FILE = 'src/shared/config/texts.ts';

/** `Post`·`open` 같은 한 단어는 문서에서 다른 뜻으로도 쓰여 보지 않는다 */
const isMultiWord = (name) => /[a-z0-9][A-Z]/.test(name) || /^[A-Z0-9]+_[A-Z0-9_]+$/.test(name);

/**
 * diff에서 지운 선언(`TEXTS` 파일은 문구 키도) 중 지금 코드 어디에도 없는 이름을 돌려준다.
 * 다른 파일로 옮긴 이름은 코드에 남아 있어 빠진다.
 */
export function findRemovedNames({ diff, code }) {
  const names = new Set();
  let file = '';

  for (const line of diff.split('\n')) {
    if (line.startsWith('--- ')) {
      file = line.slice('--- a/'.length);
      continue;
    }

    const match =
      line.match(REMOVED_DECLARATION) ?? (file === TEXTS_FILE && line.match(REMOVED_KEY));

    if (match && isMultiWord(match[1])) {
      names.add(match[1]);
    }
  }

  const remaining = new Set(code.match(new RegExp(IDENTIFIER, 'g')));

  return [...names].filter((name) => !remaining.has(name));
}
