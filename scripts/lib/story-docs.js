// 부품 문서(<부품>.mdx)를 판정한다(scripts/check-story-docs.js가 쓴다). 공용 UI 패키지(packages/ui)와 앱(src)의 문서를 함께
// 보고, 다른 규칙은 isApp으로 가른다. 틀과 정한 이유는 docs/FE-ARCHITECTURE.md §18 "부품 문서". 판정만 떼어 단위 테스트로 고정한다(src/test/scripts/story-docs.test.ts).

/** 제목(# 부품 이름) 아래에 이 순서로 있어야 하는 절 */
export const DOC_SECTIONS = ['쓰는 법', '예제', '가이드라인', '접근성', '속성'];

/** 앱 쪽 문서에서는 적을 것이 있을 때만 두는 절 */
const APP_OPTIONAL_SECTION = '접근성';

/** 직접 쓴 문서 없이 자동 문서(autodocs)를 그대로 쓰는 앱 쪽 스토리. 부품이 아니라 토큰 값을 늘어놓은 표라 쓰는 법이 없다 */
const APP_AUTODOCS_ONLY = ['shared/ui/tokens/DesignTokens'];

/**
 * 속성 표를 만드는 도구(react-docgen-typescript)의 설정. Storybook(.storybook/main.ts)과 검사가 같은 값을 써서
 * 표에 보이는 속성과 검사하는 속성이 같다. Storybook 기본값과 다른 것은 propFilter뿐이다 - 기본값은 이름 없는 타입으로
 * 선언된 Radix의 asChild를 거르지 못한다.
 */
export const DOCGEN_OPTIONS = {
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  savePropValueAsString: true,
  // 설치한 패키지에서만 온 속성(onClick 등)은 표에 싣지 않는다. 부품이 다시 선언한 속성은 남는다
  propFilter: (prop) =>
    (prop.declarations ?? []).some(({ fileName }) => !fileName.includes('node_modules')),
};

function splitByHeading(mdx) {
  const lines = mdx.split('\n');
  const headings = [];
  let inCode = false;

  lines.forEach((line, index) => {
    if (line.trimStart().startsWith('```')) {
      inCode = !inCode;

      return;
    }

    const heading = inCode ? null : /^(#{1,2}) (.+)$/.exec(line);

    if (heading) {
      headings.push({ level: heading[1].length, text: heading[2].trim(), index });
    }
  });

  return headings.map((heading, i) => ({
    ...heading,
    body: lines.slice(heading.index + 1, headings[i + 1]?.index).join('\n'),
  }));
}

/**
 * 예제마다 언제 쓰는지 적은 글과 화면(<Canvas>)이 함께 있는지 본다. 화면만 있으면 왜 그 모습을 쓰는지 알 수 없고, 글이나
 * 코드만 있으면 어떻게 보이는지 알 수 없다. 소제목(###)이 없으면 절 전체를 예제 하나로 본다.
 */
function findExampleProblems(body) {
  // 코드 블록은 화면도 설명도 아니다. 먼저 지워 코드 안의 ###와 <Canvas>를 세지 않는다
  const [head, ...rest] = body.replace(/^\s*```[\s\S]*?^\s*```/gm, '').split(/^### /m);
  const examples =
    rest.length === 0
      ? [{ name: '"예제" 절', content: head }]
      : rest.map((part) => {
          const [title, ...content] = part.split('\n');

          return { name: `예제 "${title.trim()}"`, content: content.join('\n') };
        });

  return examples.flatMap(({ name, content }) => {
    const problems = [];

    // 태그는 여러 줄에 걸치기도 한다(<Canvas of={…} story={{ … }} />)
    if (content.replace(/<[A-Z][\s\S]*?\/>/g, '').trim() === '') {
      problems.push(`${name}에 설명 글이 없습니다`);
    }

    if (!content.includes('<Canvas')) {
      problems.push(`${name}에 화면(<Canvas>)이 없습니다`);
    }

    return problems;
  });
}

function findDocProblems(mdx, isApp) {
  const [title, ...sections] = splitByHeading(mdx);

  if (title?.level !== 1 || sections.some(({ level }) => level === 1)) {
    return ['제목(# 부품 이름)이 맨 앞에 하나 있어야 합니다'];
  }

  const problems = [];
  const found = sections.map(({ text }) => text);

  const expected = DOC_SECTIONS.filter(
    (section) => !isApp || section !== APP_OPTIONAL_SECTION || found.includes(section)
  );

  if (found.join('|') !== expected.join('|')) {
    problems.push(
      `절은 "${expected.join(' → ')}" 순서여야 합니다(지금: ${found.join(' → ') || '없음'})`
    );
  }

  for (const { text, body } of sections) {
    if (body.trim() === '') {
      problems.push(`"${text}" 절이 비어 있습니다`);
    } else if (text === '예제') {
      problems.push(...findExampleProblems(body));
    }
  }

  // 소개 글은 미리보기 앞에 온다. 태그로 시작하지 않는 줄이 있으면 글이 있는 것으로 본다
  const [intro, ...preview] = title.body.split('<Canvas');

  if (!intro.split('\n').some((line) => line.trim() !== '' && !line.trim().startsWith('<'))) {
    problems.push('제목 아래에 소개 글이 없습니다');
  }

  if (preview.length === 0) {
    problems.push('소개 글 아래에 미리보기(<Canvas>)가 없습니다');
  }

  return problems;
}

/**
 * 문서가 쓰는 이름(<Canvas>, of={ButtonStories}) 중 import하지 않은 것. Storybook 빌드는 통과하고 그 문서를 열 때만
 * 깨진다. 코드 예시(``` 블록과 `글 안의 코드`)는 보여 주기만 하는 글이라 보지 않는다.
 */
function findMissingImports(mdx) {
  const source = mdx.replace(/^\s*```[\s\S]*?^\s*```/gm, '').replace(/`[^`\n]*`/g, '');
  const imported = new Set(
    [...source.matchAll(/^import\s+([^;]*?)\s+from\s/gm)].flatMap(([, names]) =>
      // `A as B`, `* as B`는 뒤의 이름으로 쓴다
      names.split(/[{},]/).map((name) =>
        name
          .trim()
          .split(/\s+as\s+/)
          .at(-1)
      )
    )
  );
  const used = [...source.matchAll(/<([A-Z]\w*)|\bof=\{(\w+)/g)].map(([, tag, of]) => tag ?? of);

  return [...new Set(used)].filter((name) => !imported.has(name));
}

/** 폐기 예정은 상태 태그와 코드의 `@deprecated`에 함께 적는다. 태그는 문서에, 주석은 편집기와 배포된 타입 선언에 보인다 */
function findDeprecationProblems({ status, exports }) {
  // 속성도 설명 글도 없는 부품은 읽는 도구가 건너뛴다(react-docgen-typescript 2.4.0 lib/parser.js:280). 그대로 두면 통과로 보인다
  if (exports.length === 0) {
    return ['코드에서 부품을 읽지 못했습니다(속성이 없는 부품에는 설명 주석이 있어야 합니다)'];
  }

  if (status === 'deprecated') {
    return exports
      .filter(({ deprecated }) => !deprecated)
      .map(
        ({ name }) => `상태가 deprecated인데 ${name}에 "@deprecated <대신 쓸 것>" 주석이 없습니다`
      );
  }

  return exports
    .filter(({ deprecated }) => deprecated !== undefined)
    .map(
      ({ name }) => `${name}에 @deprecated가 있는데 스토리의 상태 태그가 'deprecated'가 아닙니다`
    );
}

/**
 * 부품마다 문서가 있고 틀을 지켰는지, 문서가 쓰는 이름을 import했는지, 부품이 스스로 정한 속성에 설명이 있는지, 폐기 예정 표시가
 * 태그와 코드에 함께 있는지 본다. 앱 쪽 부품(isApp)은 상태를 적지 않으므로 폐기 예정 표시를 보지 않는다.
 */
export function checkStoryDocs({ components, isApp = false }) {
  const problems = [];
  const targets = isApp
    ? components.filter(({ path }) => !APP_AUTODOCS_ONLY.includes(path))
    : components;

  for (const { path, mdx, status, exports } of targets) {
    if (!isApp) {
      problems.push(
        ...findDeprecationProblems({ status, exports }).map((problem) => `${path}: ${problem}`)
      );
    }

    if (mdx === null) {
      problems.push(`${path}: 옆에 부품 문서(.mdx)가 없습니다`);
      continue;
    }

    problems.push(...findDocProblems(mdx, isApp).map((problem) => `${path}: ${problem}`));
    problems.push(
      ...findMissingImports(mdx).map((name) => `${path}: ${name}을(를) import하지 않고 씁니다`)
    );

    if (exports.some(({ props }) => props.length > 0) && !mdx.includes('<ArgTypes')) {
      problems.push(`${path}: 속성 표(<ArgTypes>)가 없습니다`);
    }

    for (const { name, props } of exports) {
      for (const prop of props) {
        if (prop.description.trim() === '') {
          problems.push(`${path}: ${name}의 ${prop.name} 속성에 설명(/** */ 주석)이 없습니다`);
        }
      }
    }
  }

  return { checked: targets.length, problems };
}
