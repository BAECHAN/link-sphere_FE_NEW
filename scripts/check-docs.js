// 문서(README.md, docs/*.md, .claude/CLAUDE.md, .claude/commands/**, .claude/skills/**, .claude/rules/**)가
// 가리키는 파일 경로·줄 번호가 실제 코드와 아직 맞는지 검사한다. 2026-09-07, 문서 구조
// 감사에서 TESTING.md가 폐기된 src/domains/ 레이어를 한 달 넘게 정본처럼 서술하고 있던
// 걸 발견한 뒤 만들었다 — 그 문제는 사람이 수시로 다시 읽지 않는 한 절대 스스로 안 잡힌다.
// 2026-09-10, 레포 전체 재감사에서 `.claude/commands/`·`.claude/skills/`가 애초에 검사
// 대상이 아니었던 것과(그 사이 슬래시 커맨드 템플릿이 지금 그대로 쓰면 lint를 못 통과하는
// 코드를 생성하는 채로 방치돼 있었다), `src/` 접두사 없이 쓴 경로 서술(`entities/bookmark/
// folder/ui/...` 같은 형태)을 놓치던 것 두 가지를 보강했다.
//
// 2026-12-17, "`파일`의 `이름`"처럼 파일과 짝지어 적은 코드 이름이 그 파일에 있는지도 본다
// (판정과 예외 목록은 scripts/lib/doc-names.js).
//
// 정직한 한계: 이 스크립트는 "그 경로가 존재하는가"·"그 줄 번호가 파일 범위
// 안인가"·"짝지어 적은 이름이 그 파일에 있는가"만 본다. "그 줄에 실제로 그 내용이
// 있는가"와 "동작 설명이 맞는가"는 검사하지 못한다 — 그래서 자주 바뀌는 파일(예:
// eslint.config.js)은 애초에 줄 번호로 인용하지 않는 쪽이 정공법이다(문서 안에서 그렇게 하고 있다).
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { checkDocNames, DOC_NAME_EXCEPTIONS, isLivingDoc } from './lib/doc-names.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

/** dirRelPath 아래 모든 .md 파일을 재귀 수집한다(중첩 디렉터리 포함). 디렉터리가 없으면 빈 배열. */
function collectMarkdownFiles(dirRelPath) {
  const dirAbs = path.join(ROOT, dirRelPath);

  if (!fs.existsSync(dirAbs)) {
    return [];
  }

  return fs
    .readdirSync(dirAbs, { recursive: true })
    .filter((f) => f.endsWith('.md'))
    .map((f) => `${dirRelPath}/${f}`);
}

const TARGET_FILES = [
  'README.md',
  '.claude/CLAUDE.md',
  ...fs
    .readdirSync(path.join(ROOT, 'docs'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => `docs/${f}`),
  ...collectMarkdownFiles('.claude/commands'),
  ...collectMarkdownFiles('.claude/skills'),
  ...collectMarkdownFiles('.claude/rules'),
];

const STALE_REVIEW_DAYS = 30;

// 문서 안에서 "이 경로는 아직 없는 게 정상"이라고 표시하는 마커.
// 코드 펜스 바로 앞 줄(빈 줄 포함 2줄 이내)에 있으면 그 펜스 전체를 건너뛴다.
const IGNORE_MARKER = '<!-- check-docs-ignore';

// BE 레포 경로 등, 이 레포 기준으로는 원래 존재하지 않는 걸로 정상인 접두사.
const KNOWN_EXTERNAL_PREFIXES = ['src/main/kotlin/'];

let errorCount = 0;
let warningCount = 0;

function reportError(file, line, message) {
  errorCount += 1;
  console.error(`✗ ${file}:${line}  ${message}`);
}

function reportWarning(file, line, message) {
  warningCount += 1;
  console.warn(`⚠ ${file}:${line}  ${message}`);
}

/** 파일을 줄 배열로 읽되, 각 줄이 "무시된 코드 펜스 안"인지 표시한 배열도 함께 준다. */
function readLinesWithIgnoreZones(absPath) {
  const raw = fs.readFileSync(absPath, 'utf8');
  const lines = raw.split('\n');
  const ignored = new Array(lines.length).fill(false);

  let pendingIgnore = false;
  let inFence = false;
  let fenceIsIgnored = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (line.includes(IGNORE_MARKER)) {
      pendingIgnore = true;
      continue;
    }

    const isFenceLine = /^\s*```/.test(line);

    if (isFenceLine && !inFence) {
      inFence = true;
      fenceIsIgnored = pendingIgnore;
      pendingIgnore = false;
      ignored[i] = fenceIsIgnored;
      continue;
    }

    if (isFenceLine && inFence) {
      ignored[i] = fenceIsIgnored;
      inFence = false;
      fenceIsIgnored = false;
      continue;
    }

    if (inFence) {
      ignored[i] = fenceIsIgnored;
    } else if (!/^\s*$/.test(line)) {
      // 코드 펜스 밖의 실질적인 줄이 나오면 마커 유효기간이 끝난다
      // (마커는 바로 다음에 오는 펜스 하나만 겨냥한다).
      pendingIgnore = false;
    }
  }

  return { lines, ignored };
}

// src/**, .github/**, infra/**, packages/ui/**, examples/** 아래 파일 하나를 가리키는 것으로 보이는 토큰.
// 확장자가 있는 경로만 대상으로 한다 — 확장자 없는 디렉터리 경로(`src/entities/post/`)는
// grep 정확도가 떨어져 오탐이 크므로 제외한다.
// packages/ui·examples가 없으면 `packages/ui/src/atoms/button.tsx` 안의 `src/atoms/button.tsx`만 떼어 루트 경로로
// 검사했다(2026-11-20, 공용 UI 패키지 분리 리허설에서 발견). 왼쪽부터 찾으므로 패키지 경로 전체가 먼저 잡힌다.
// `packages/` 전체가 아니라 `packages/ui/`만 보는 것은 문서가 다른 저장소의 경로(`packages/css/base.css` 등)를 자주 인용해서다.
const PATH_TOKEN_RE =
  /\b(packages\/ui|examples|src|\.github|infra)\/[A-Za-z0-9/_.-]*\.[A-Za-z0-9]+\b/g;

// FSD 레이어 이름으로 시작하지만 `src/` 접두사가 빠진 경로 서술(예: `entities/bookmark/
// folder/ui/BookmarkFolderSelectDialog.tsx`) — 산문·트리 그림에서 실제로 이렇게 쓰인다
// (2026-09-10 레포 재감사에서 BOOKMARK.md·DEPLOY.md·FCM 문서 등이 이 형태라 기존
// PATH_TOKEN_RE가 놓치고 있던 걸 발견). `src/`를 붙여 같은 방식으로 존재를 검사한다.
// `(?<!@\/)`: `@/entities/post/api/post.keys`처럼 TS path alias(`@/`) import 스펙은
// 확장자를 안 쓰는데, `.keys`·`.schema`·`.store`처럼 이 레포 파일명 자체에 점이 들어가는
// 세그먼트가 있어 자칫 "확장자"로 오인되기 쉽다 — import 코드는 원래 이 검사 대상이
// 아니었다(기존 PATH_TOKEN_RE도 `src/` 리터럴만 봐서 `@/` import는 애초에 안 걸렸다).
const BARE_LAYER_PATH_RE =
  /(?<!@\/)\b(app|pages|widgets|features|entities|shared)\/[A-Za-z0-9/_.-]*\.[A-Za-z0-9]+\b/g;

// docs/DECISIONS.md는 append-only ADR 로그다(.claude/rules/docs-format.md "docs/ 내부 분류" 참고) —
// "배경" 서술이 결정 당시의(지금은 존재하지 않을 수 있는) 경로를 정확히 가리키는 게
// 오히려 맞는 동작이라, bare 경로 검사 대상에서 제외한다. src/ 리터럴 접두사가 붙은
// 경로(PATH_TOKEN_RE)는 이 파일에서도 그대로 검사한다.
const HISTORICAL_LOG_FILES = new Set(['docs/DECISIONS.md']);

function checkPathsExist(file, absPath, lines, ignored) {
  lines.forEach((line, idx) => {
    if (ignored[idx]) {
      return;
    }

    const srcMatches = line.match(PATH_TOKEN_RE) || [];
    // src/... 토큰의 부분 문자열(예: `src/entities/post/post.api.ts` 안의
    // `entities/post/post.api.ts`)이 BARE_LAYER_PATH_RE에도 다시 걸려 중복 보고되지
    // 않도록, 이미 매칭된 구간을 같은 길이의 공백으로 지운 라인에서만 bare 패턴을 찾는다.
    const bareLine = line.replace(PATH_TOKEN_RE, (m) => ' '.repeat(m.length));
    const bareMatches = HISTORICAL_LOG_FILES.has(file)
      ? []
      : (bareLine.match(BARE_LAYER_PATH_RE) || []).map((m) => `src/${m}`);

    for (const rawMatch of [...srcMatches, ...bareMatches]) {
      // 트리 그림의 마지막 문자(쉼표, 괄호 등)가 붙어 들어오는 경우를 정리
      const match = rawMatch.replace(/[),.]+$/, '');

      if (KNOWN_EXTERNAL_PREFIXES.some((prefix) => match.startsWith(prefix))) {
        continue;
      }

      const targetAbs = path.join(ROOT, match);

      if (!fs.existsSync(targetAbs)) {
        reportError(file, idx + 1, `존재하지 않는 경로: ${match}`);
      }
    }
  });
}

// `path:line` 또는 `path:line-line` 형태. 백틱 유무 둘 다 허용.
// 경로에 슬래시가 있거나(디렉터리 포함) 알려진 루트 설정 파일일 때만 검사한다 —
// `useRecentFolders.ts:6`처럼 디렉터리 없는 파일명은 레포에 동명 파일이 여러 개
// 있을 수 있어 이 스크립트가 신뢰성 있게 찾을 수 없다(정직한 한계).
const ROOT_CONFIG_FILES = new Set([
  'package.json',
  'eslint.config.js',
  '.prettierignore',
  'vite.config.ts',
  'tsconfig.app.json',
]);

const LINE_REF_RE = /`?([A-Za-z0-9_./-]+\.[A-Za-z]+):(\d+)(?:-(\d+))?`?/g;

function checkLineRefsInBounds(file, lines, ignored) {
  lines.forEach((line, idx) => {
    if (ignored[idx]) {
      return;
    }

    let match = LINE_REF_RE.exec(line);

    while (match !== null) {
      const [, refPath, startStr, endStr] = match;
      const hasDir = refPath.includes('/');

      if (hasDir || ROOT_CONFIG_FILES.has(refPath)) {
        const targetAbs = path.join(ROOT, refPath);

        if (fs.existsSync(targetAbs)) {
          const totalLines = fs.readFileSync(targetAbs, 'utf8').split('\n').length;
          const start = Number(startStr);
          const end = endStr ? Number(endStr) : start;

          if (start > totalLines || end > totalLines) {
            reportError(
              file,
              idx + 1,
              `${refPath}:${startStr}${endStr ? `-${endStr}` : ''} — 파일은 ${totalLines}줄뿐`
            );
          }
        }
      }

      match = LINE_REF_RE.exec(line);
    }
  });
}

// <details>/</details> 짝이 맞는지 검사한다. 안 맞으면 GitHub이 그 사이 마크다운을
// 다음 항목까지 통째로 접어버린다. CHANGELOG.md에서 12건이 방치돼 있던 걸 계기로
// 추가했다(2026-09-22).
function checkDetailsBalance(file, lines) {
  let depth = 0;
  let openedAt = null;

  lines.forEach((line, idx) => {
    // 인라인 코드(예: 이 규칙 자체를 설명하며 `<details>`라고 백틱으로 감싸 언급하는
    // 산문)는 실제 태그 사용이 아니므로 먼저 걷어내고 센다.
    const stripped = line.replace(/`[^`]*`/g, '');

    if (stripped.includes('<details>')) {
      if (depth === 0) {
        openedAt = idx + 1;
      }

      depth += 1;
    }

    if (stripped.includes('</details>')) {
      depth -= 1;
    }
  });

  if (depth > 0) {
    reportError(file, openedAt, '<details>가 </details> 없이 닫히지 않음');
  } else if (depth < 0) {
    reportError(file, 1, '</details>가 <details>보다 많음 (짝이 안 맞음)');
  }
}

function checkReadmeDocsSync() {
  const readmePath = path.join(ROOT, 'README.md');
  const readme = fs.readFileSync(readmePath, 'utf8');
  const docsSectionMatch = readme.match(/## 문서\n([\s\S]*?)(\n## |\n$)/);

  if (!docsSectionMatch) {
    reportError('README.md', 1, '"## 문서" 섹션을 찾을 수 없음');

    return;
  }

  const section = docsSectionMatch[1];
  const referenced = new Set(
    Array.from(section.matchAll(/docs\/([A-Za-z0-9-]+\.md)/g)).map((m) => m[1])
  );

  const actual = new Set(fs.readdirSync(path.join(ROOT, 'docs')).filter((f) => f.endsWith('.md')));

  for (const f of actual) {
    if (!referenced.has(f)) {
      reportError('README.md', 1, `docs/${f}가 "## 문서" 섹션에 등록되지 않음`);
    }
  }

  for (const f of referenced) {
    if (!actual.has(f)) {
      reportError('README.md', 1, `"## 문서" 섹션이 가리키는 docs/${f}가 실존하지 않음`);
    }
  }
}

function checkLastReviewedFreshness(file, content) {
  const match = content.match(/\*\*마지막 검토\*\*:\s*(\d{4}-\d{2}-\d{2})/);

  if (!match) {
    return;
  }

  const reviewed = new Date(match[1]);
  const ageDays = Math.floor((Date.now() - reviewed.getTime()) / (1000 * 60 * 60 * 24));

  if (ageDays > STALE_REVIEW_DAYS) {
    reportWarning(
      file,
      1,
      `마지막 검토가 ${ageDays}일 전(${match[1]}) — 구조가 그새 바뀌지 않았는지 확인 권장`
    );
  }
}

// 문서에 파일과 짝지어 적은 이름이 그 파일에 있는지 본다. 당시 이름을 그대로 두는 기록(DECISIONS.md 등)은 뺀다.
function checkNamesInFiles() {
  // 아직 커밋하지 않은 새 파일도 보고, 지웠지만 커밋하지 않은 파일은 뺀다
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    cwd: ROOT,
    encoding: 'utf8',
  })
    .split('\n')
    .filter((file) => file !== '' && fs.existsSync(path.join(ROOT, file)));
  const contents = new Map();

  const readFile = (file) => {
    if (!contents.has(file)) {
      contents.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8'));
    }

    return contents.get(file);
  };

  const { stale, unusedExceptions } = checkDocNames({
    docs: TARGET_FILES.filter(isLivingDoc).map((file) => ({
      path: file,
      markdown: readFile(file),
    })),
    files,
    readFile,
    exceptions: DOC_NAME_EXCEPTIONS,
  });

  for (const { doc, line, file, name, foundIn } of stale) {
    const hint =
      foundIn.length > 0 ? `지금은 ${foundIn.join(', ')}에 있음` : '앱 코드 어디에도 없음';

    reportError(doc, line, `${file}에 없는 이름: ${name} (${hint})`);
  }

  if (stale.length > 0) {
    console.error(
      '  → 문서를 지금 코드에 맞게 고친다. 지운 경위를 적은 글이나 외부 저장소 설명이면 scripts/lib/doc-names.js의 DOC_NAME_EXCEPTIONS에 이유와 함께 적는다.'
    );
  }

  for (const { doc, file, name } of unusedExceptions) {
    reportError(
      'scripts/lib/doc-names.js',
      1,
      `쓰이지 않는 예외: ${doc}의 "${file}의 ${name}" — DOC_NAME_EXCEPTIONS에서 지운다`
    );
  }
}

function main() {
  for (const relPath of TARGET_FILES) {
    const absPath = path.join(ROOT, relPath);
    const { lines, ignored } = readLinesWithIgnoreZones(absPath);

    checkPathsExist(relPath, absPath, lines, ignored);
    checkLineRefsInBounds(relPath, lines, ignored);
    checkLastReviewedFreshness(relPath, lines.join('\n'));
    checkDetailsBalance(relPath, lines);
  }

  // CHANGELOG.md는 과거 리네임된 파일도 역사 기록으로 남기는 게 의도라 경로 존재 검사
  // 대상(TARGET_FILES)에는 넣지 않지만, <details> 짝맞춤은 여기서도 그대로 유효하다.
  {
    const relPath = 'CHANGELOG.md';
    const { lines } = readLinesWithIgnoreZones(path.join(ROOT, relPath));

    checkDetailsBalance(relPath, lines);
  }

  checkReadmeDocsSync();
  checkNamesInFiles();

  if (warningCount > 0) {
    console.warn(`\n${warningCount}개 경고 (통과에는 영향 없음)`);
  }

  if (errorCount > 0) {
    console.error(
      `\n${errorCount}개 오류 — 문서가 가리키는 경로·줄 번호·이름을 실제와 맞춰주세요.`
    );
    process.exit(1);
  }

  console.log('문서-코드 참조 검사 통과.');
}

main();
