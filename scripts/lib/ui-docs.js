// 공용 UI 패키지의 부품 문서(<부품>.mdx)를 AI가 읽을 글(.md)로 바꾸고 목차(llms.txt)를 만든다(scripts/generate-ui-docs.js가 쓴다).
// 글로 바꾸지 못한 것이 조용히 빠지지 않게, 모르는 태그·못 찾은 스토리·풀리지 않은 링크·패키지 밖에서 쓸 수 없는 경로가 있으면
// 오류를 던진다. 단위 테스트는 src/test/scripts/ui-docs.test.ts, 배경은 docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5 "AI가 읽을 글".
import path from 'node:path';
import ts from 'typescript';
import { toSemanticColorClass } from './semantic-color-class.js';
import { STATUS_INFO } from './story-status.js';

const PACKAGE = '@baechan/ui';

/** 코드 블록(```)과 그 밖의 글을 나눈다. 코드 블록은 홀수 자리에 온다 */
const splitCodeBlocks = (text) => text.split(/(^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$)/m);

/** `글 안의 코드`는 태그나 링크처럼 보여도 글이다 */
const dropInlineCode = (text) => text.replace(/`[^`\n]*`/g, '');

// ── 스토리 코드 ──────────────────────────────────────────────

const unwrap = (node) =>
  ts.isParenthesizedExpression(node) || ts.isSatisfiesExpression(node) || ts.isAsExpression(node)
    ? unwrap(node.expression)
    : node;

function findProperty(object, name) {
  return object?.properties.find((property) => property.name?.getText() === name)?.initializer;
}

/** 스토리 파일에서 부품, 기본 속성, 스토리, 예제가 쓰는 선언과 import를 읽는다 */
function readStoryFile(source) {
  const file = ts.createSourceFile('story.tsx', source, ts.ScriptTarget.Latest, true, 4);
  const imports = new Map();
  const declarations = new Map();
  const stories = new Map();
  let meta;

  for (const statement of file.statements) {
    if (ts.isImportDeclaration(statement)) {
      const from = statement.moduleSpecifier.text;
      const { name, namedBindings, isTypeOnly } = statement.importClause ?? {};

      if (name) {
        imports.set(name.text, { from, text: name.text, isDefault: true, isTypeOnly });
      }

      for (const element of namedBindings?.elements ?? []) {
        imports.set(element.name.text, { from, text: element.getText(), isTypeOnly });
      }
    } else if (ts.isVariableStatement(statement)) {
      for (const { name, type, initializer } of statement.declarationList.declarations) {
        if (name.getText() === 'meta') {
          meta = unwrap(initializer);
        } else if (type?.getText() === 'Story') {
          stories.set(name.getText(), unwrap(initializer));
        } else {
          declarations.set(name.getText(), statement);
        }
      }
    } else if (statement.name && statement.name.text !== 'Story') {
      declarations.set(statement.name.text, statement);
    }
  }

  return { imports, declarations, stories, meta };
}

/** 노드의 글을 돌려준다. 주석과 테스트용 함수(fn)를 빼고, `replace`가 글을 돌려준 노드는 그 글로 바꾼다 */
function print(node, replace = () => undefined) {
  const { text } = node.getSourceFile();
  const edits = [];

  // 한 줄을 통째로 쓴 주석은 줄까지 뺀다
  const removeComment = (start, end) => {
    const isWholeLine = text.slice(text.lastIndexOf('\n', start - 1) + 1, start).trim() === '';
    const rest = isWholeLine ? /^[ \t]*\n/.exec(text.slice(end)) : null;

    edits.push([start, end + (rest?.[0].length ?? 0), '']);
  };

  const visit = (child) => {
    const replaced = replace(child);

    if (replaced !== undefined) {
      edits.push([child.getStart(), child.end, replaced]);

      return;
    }

    // {/* 주석 */}
    if (ts.isJsxExpression(child) && !child.expression) {
      removeComment(child.getStart(), child.end);

      return;
    }

    // fn()은 부른 횟수를 세는 테스트용 함수다. fn(구현)이면 구현만 남긴다
    if (ts.isCallExpression(child) && child.expression.getText() === 'fn') {
      edits.push([
        child.getStart(),
        child.end,
        child.arguments[0] ? print(child.arguments[0], replace) : '() => {}',
      ]);

      return;
    }

    const children = child.getChildren();

    // JSX 글자에는 주석이 없다(주소의 //가 주석으로 읽히지 않게 건너뛴다)
    if (children.length === 0 && child.pos >= node.getStart() && !ts.isJsxText(child)) {
      for (const comment of [
        ...(ts.getTrailingCommentRanges(text, child.pos) ?? []),
        ...(ts.getLeadingCommentRanges(text, child.pos) ?? []),
      ]) {
        removeComment(comment.pos, comment.end);
      }
    }

    children.forEach(visit);
  };

  visit(node);

  let result = '';
  let position = node.getStart();

  for (const [start, end, replacement] of edits.sort((a, b) => a[0] - b[0])) {
    if (start >= position) {
      result += text.slice(position, start) + replacement;
      position = end;
    }
  }

  return result + text.slice(position, node.end);
}

/**
 * 부품에 넘기는 속성. 값을 일부러 비운 것(undefined)과 기본값을 다시 적은 것은 넘기지 않은 것과 같아 코드에 적지 않는다.
 * 그래도 목록에는 남긴다 - `{...args}`보다 앞에 적힌 같은 속성은 이 값이 덮는다.
 */
function readArgs(objects, defaults) {
  const args = new Map();

  for (const property of objects.flatMap((object) => object?.properties ?? [])) {
    const name = property.name.text;

    if (!property.initializer) {
      throw new Error(`args의 ${property.getText()}를 속성으로 풀지 못했습니다`);
    }

    const value = property.initializer;
    const text = ts.isStringLiteral(value) ? value.text : value.getText();

    args.set(name, {
      value,
      isOmitted: value.getText() === 'undefined' || text === defaults.get(name),
    });
  }

  return args;
}

/** 따옴표 안에 그대로 적을 수 있는 글 */
const isPlainText = (node) => ts.isStringLiteral(node) && !/["\\{}<>&\n]/.test(node.text);

function printAttribute(name, value) {
  if (isPlainText(value)) {
    return `${name}="${value.text}"`;
  }

  return value.kind === ts.SyntaxKind.TrueKeyword ? name : `${name}={${print(value)}}`;
}

/** 코드에 적을 속성. children은 태그 사이에 적는다 */
const printAttributes = (args, skipped = []) =>
  [...args]
    .filter(([name, { isOmitted }]) => name !== 'children' && !isOmitted && !skipped.includes(name))
    .map(([name, { value }]) => printAttribute(name, value));

function printChildren(args) {
  const children = args.get('children');

  if (!children || children.isOmitted) {
    return '';
  }

  const node = unwrap(children.value);

  if (isPlainText(node) && node.text === node.text.trim()) {
    return node.text;
  }

  if (ts.isJsxFragment(node)) {
    return print(node).replace(/^<>|<\/>$/g, '');
  }

  return ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)
    ? print(node)
    : `{${print(node)}}`;
}

/** 속성만 적은 스토리(`args`)를 부품을 쓰는 코드로 푼다 */
function printElement(tag, args) {
  const start = `<${[tag, ...printAttributes(args)].join(' ')}`;
  const children = printChildren(args);

  return children ? `${start}>${children}</${tag}>` : `${start} />`;
}

/** `<Button disabled {...args}>`를 속성이 하나씩 적힌 코드로 푼다. 같은 속성은 뒤에 적은 것이 이긴다 */
function printSpread(opening, args) {
  const { properties } = opening.attributes;
  const index = properties.findIndex(ts.isJsxSpreadAttribute);
  const names = properties.map((property) => property.name?.getText());
  const isSelfClosing = ts.isJsxSelfClosingElement(opening);
  const written = properties.flatMap((property, i) => {
    if (i === index) {
      return printAttributes(args, names.slice(index));
    }

    return i < index && args.has(names[i])
      ? []
      : [print(property, (node) => replaceArgs(node, args))];
  });
  const start = `<${[opening.tagName.getText(), ...written].join(' ')}`;

  if (!isSelfClosing) {
    return `${start}>`;
  }

  const children = printChildren(args);

  return children ? `${start}>${children}</${opening.tagName.getText()}>` : `${start} />`;
}

function replaceArgs(node, args) {
  const isOpening = ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node);

  if (
    isOpening &&
    node.attributes.properties.some(
      (property) => ts.isJsxSpreadAttribute(property) && property.expression.getText() === 'args'
    )
  ) {
    return printSpread(node, args);
  }

  if (ts.isPropertyAccessExpression(node) && node.expression.getText() === 'args') {
    const arg = args.get(node.name.text);

    return arg ? print(arg.value) : 'undefined';
  }

  return undefined;
}

/** 스토리가 그리는 화면을 식 하나로 돌려준다 */
function printStory({ stories, meta }, name, components) {
  const story = stories.get(name);

  if (!story) {
    throw new Error(`스토리 ${name}을(를) 찾지 못했습니다`);
  }

  const tag = findProperty(meta, 'component').getText();
  const props = components.find((component) => component.name === tag)?.props ?? [];
  const args = readArgs(
    [findProperty(meta, 'args'), findProperty(story, 'args')],
    new Map(props.map((prop) => [prop.name, prop.defaultValue?.value]))
  );
  const render = findProperty(story, 'render');
  let code;

  if (!render) {
    code = printElement(tag, args);
  } else if (ts.isArrowFunction(render) && !ts.isBlock(render.body)) {
    code = print(unwrap(render.body), (node) => replaceArgs(node, args));
  } else {
    throw new Error(`스토리 ${name}의 render는 화면을 바로 돌려주는 화살표 함수여야 합니다`);
  }

  // 스토리마다 두른 바깥 틀(decorators)은 예제의 일부라 싣는다. 파일 전체에 두른 것(배치, FormProvider·TooltipProvider)은 예제마다
  // 되풀이되어 싣지 않는다 - 감싸야 한다는 것은 목차와 각 문서의 글이 알린다
  for (const decorator of findProperty(story, 'decorators')?.elements ?? []) {
    const inner = code;

    code = print(unwrap(decorator.body), (node) =>
      ts.isJsxSelfClosingElement(node) && node.tagName.getText() === 'Story' ? inner : undefined
    );
  }

  return code;
}

/** 코드가 쓰는 이름. 속성 이름(`a.name`, `{ name: … }`, `<A name>`)은 뺀다 */
function findNames(code) {
  const file = ts.createSourceFile('code.tsx', code, ts.ScriptTarget.Latest, true, 4);
  const names = new Set();

  const visit = (node) => {
    const { parent } = node;

    if (
      ts.isIdentifier(node) &&
      !(ts.isPropertyAccessExpression(parent) && parent.name === node) &&
      !(
        (ts.isPropertyAssignment(parent) ||
          ts.isPropertySignature(parent) ||
          ts.isJsxAttribute(parent)) &&
        parent.name === node
      )
    ) {
      names.add(node.text);
    }

    node.forEachChild(visit);
  };

  visit(file);

  return names;
}

function printImports(used) {
  const byModule = new Map();

  for (const item of used) {
    byModule.set(item.from, [...(byModule.get(item.from) ?? []), item]);
  }

  return [...byModule].map(([from, items]) => {
    const named = items.filter(({ isDefault }) => !isDefault).map(({ text }) => text);
    const parts = [
      ...items.filter(({ isDefault }) => isDefault).map(({ text }) => text),
      ...(named.length > 0 ? [`{ ${named.join(', ')} }`] : []),
    ];

    return `import ${items.every(({ isTypeOnly }) => isTypeOnly) ? 'type ' : ''}${parts.join(', ')} from '${from}';`;
  });
}

/**
 * 스토리 하나를 부품을 쓰는 코드로 바꾼다. 쓰인 import와 예제 부품까지 넣고, 주석과 테스트 코드(`play`)는 뺀다.
 * `components`는 기본값을 알아볼 때 쓰는 속성 목록, `format`은 서식을 맞추는 함수다.
 */
export async function renderStory(source, name, { components, format }) {
  const file = readStoryFile(source);
  const element = printStory(file, name, components);
  const declarations = new Map();
  const imports = new Set();
  const queue = [...findNames(element)];

  for (const used of queue) {
    const statement = file.declarations.get(used);

    if (statement && !declarations.has(statement)) {
      const text = print(statement);

      declarations.set(statement, text);
      queue.push(...findNames(text));
    }

    if (file.imports.has(used)) {
      imports.add(used);
    }
  }

  // 원본에 적힌 순서를 지킨다
  const code = [
    printImports(
      [...file.imports].filter(([key]) => imports.has(key)).map(([, item]) => item)
    ).join('\n'),
    ...[...new Set(file.declarations.values())]
      .filter((statement) => declarations.has(statement))
      .map((statement) => declarations.get(statement)),
    `${element};`,
  ];

  return (await format(code.filter(Boolean).join('\n\n'))).trim();
}

// ── 속성 표 ──────────────────────────────────────────────────

const toCell = (text) =>
  text
    .replace(/\s*\n\s*/g, ' ')
    .replaceAll('|', '\\|')
    .trim();

function renderProps(props) {
  const rows = props.map(({ name, type, required, defaultValue, description }) => {
    const typeText =
      type.name === 'enum' ? type.value.map(({ value }) => value).join(' | ') : type.name;

    return [
      `\`${name}\`${required ? ' (필수)' : ''}`,
      `\`${toCell(typeText)}\``,
      defaultValue ? `\`${toCell(String(defaultValue.value))}\`` : '-',
      toCell(description.replace(/^@deprecated\s*/m, '**폐기 예정**: ')),
    ];
  });

  return [['속성', '타입', '기본값', '설명'], ['---', '---', '---', '---'], ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');
}

// ── 문서 한 장 ───────────────────────────────────────────────

/** Storybook 문서 주소에 쓰이는 이름(Shared/UI/Atoms/Button → shared-ui-atoms-button) */
const toDocId = (title) => title.toLowerCase().replace(/[^a-z0-9가-힣]+/g, '-');

const readTitle = (story) => {
  const title = /^ {2}title: '([^']+)'/m.exec(story)?.[1];

  return title ? toDocId(title) : null;
};

/** 한 문서에서 다른 문서로 가는 상대 경로 */
const toRelative = (from, to) => `${path.posix.relative(path.posix.dirname(from), to)}.md`;

function findLeftovers(markdown, publicPaths) {
  const problems = [];
  const isPublic = (subpath) =>
    publicPaths.some((pattern) =>
      pattern.endsWith('*') ? subpath.startsWith(pattern.slice(0, -1)) : subpath === pattern
    );

  splitCodeBlocks(markdown).forEach((part, index) => {
    if (index % 2 === 0) {
      const text = dropInlineCode(part);

      for (const [tag] of text.matchAll(/<\/?[A-Za-z][\w.]*|\{[^}\n]*/g)) {
        problems.push(`글로 바꾸지 못한 것이 남았습니다: ${tag}`);
      }

      for (const [, href] of text.matchAll(/\]\(([^)\s]+)[^)]*\)/g)) {
        if (!/^(https?:\/\/|#|(\.\.\/)*[\w/-]+\.md$)/.test(href)) {
          problems.push(`풀리지 않은 링크가 있습니다: ${href}`);
        }
      }
    }

    for (const [, from] of index % 2 === 1 ? part.matchAll(/\bfrom '([^']+)'/g) : []) {
      if (
        from.startsWith('.') ||
        from.startsWith('#') ||
        from.includes('storybook') ||
        (from.startsWith(PACKAGE) && !isPublic(`.${from.slice(PACKAGE.length)}`))
      ) {
        problems.push(`패키지를 설치한 쪽에서 쓸 수 없는 경로입니다: ${from}`);
      }
    }
  });

  // 저장소 안 문서는 패키지에 없다. 전체 주소(https://…/docs/…)로 적은 것은 괜찮다
  for (const [, file] of markdown.matchAll(/(?<![\w/.-])((?:\.\.?\/)*docs\/[\w./-]+)/g)) {
    problems.push(`저장소 안 문서를 가리킵니다: ${file}`);
  }

  return problems;
}

/** Ready가 아닌 상태. 대부분이 Ready라 다른 것만 글에 적는다 */
const readNotice = ({ status }) => (status === 'ready' ? undefined : STATUS_INFO[status]);

/** 제목 아래에 적는 상태. 폐기 예정이면 대신 쓸 것을 잇는다 */
function renderNotice(component) {
  const notice = readNotice(component);

  if (!notice) {
    return '';
  }

  const replacements = new Set(component.exports.map(({ deprecated }) => deprecated));

  const text = [`**${notice.label}**: ${notice.description}`, ...replacements]
    .filter(Boolean)
    .join(' ')
    .replace(/\s*\n\s*/g, ' ');

  return `> ${text}\n\n`;
}

async function toMarkdown({ component, idToPath, publicPaths, format }) {
  const { mdx, story, exports } = component;
  const parts = splitCodeBlocks(mdx);

  for (let i = 0; i < parts.length; i += 2) {
    let text = parts[i]
      .replace(/^import\s[\s\S]*?\sfrom\s+'[^']+';\n/gm, '')
      .replace(/^<(?:Meta|ComponentStatus)\b[^>]*\/>\n/gm, '');

    for (const [tag, name] of text.matchAll(/^<Canvas\s+of=\{\w+\.(\w+)\}[^>]*\/>/gm)) {
      const code = await renderStory(story, name, { components: exports, format });

      text = text.replace(tag, () => `\`\`\`tsx\n${code}\n\`\`\`\n`);
    }

    for (const [tag, name] of text.matchAll(/^<ArgTypes of=\{(\w+)\} \/>/gm)) {
      const found = exports.find((item) => item.name === name);

      if (!found || found.props.length === 0) {
        throw new Error(`${name}의 속성을 찾지 못했습니다`);
      }

      text = text.replace(tag, () => renderProps(found.props));
    }

    parts[i] = text.replace(/\]\(\?path=\/docs\/([^)]+?)--docs\)/g, (link, id) =>
      idToPath.has(id) ? `](${toRelative(component.path, idToPath.get(id))})` : link
    );
  }

  const markdown = `${parts
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .replace(/^# .+\n+/, (title) => title + renderNotice(component))}\n`;
  const problems = findLeftovers(markdown, publicPaths);

  if (problems.length > 0) {
    throw new Error(problems.join('\n  '));
  }

  return markdown;
}

// ── 색 이름 ──────────────────────────────────────────────────

/** 첫 문장. 토큰 설명의 나머지는 값을 정한 근거라 쓰는 쪽에는 필요 없다 */
const readFirstSentence = (text) => /^.+?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;

/** 의미 색의 클래스 이름 목록. 없는 이름을 적어도 오류가 나지 않아 짐작하지 않게 목록을 준다 */
function renderColors(tokens) {
  const rows = tokens
    .filter(({ group }) => group === 'color')
    .map((token) => [
      `\`${toSemanticColorClass(token)}\``,
      `\`${token.cssVar}\``,
      toCell(readFirstSentence(token.description ?? '')),
    ]);

  if (rows.length === 0) {
    throw new Error('의미 색 토큰을 찾지 못했습니다');
  }

  const table = [['클래스', 'CSS 변수', '쓰는 곳'], ['---', '---', '---'], ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');

  return `# 색 이름

아래에 있는 이름만 쓴다. 없는 이름을 적으면 오류 없이 색만 빠진다.

- 이름의 첫 마디가 쓸 자리다. \`fg\`는 글자(\`text-\`), \`bg\`는 바탕(\`bg-\`), \`stroke\`는 선(\`border-\`, \`ring-\`)이다.
- 밝은 테마와 어두운 테마에서 값이 저절로 바뀐다.
- 채운 바탕(\`-solid\`) 위에는 짝이 되는 글자색(\`text-fg-on-…-solid\`)을 쓴다.

${table}
`;
}

// ── 목차 ─────────────────────────────────────────────────────

const SECTIONS = [
  { folder: 'atoms', title: '가장 작은 부품 (atoms)' },
  { folder: 'elements', title: '작은 부품을 엮은 것 (elements)' },
  { folder: 'layouts', title: '화면의 틀 (layouts)' },
];

const readDocTitle = (markdown) => /^# (.+)$/m.exec(markdown)[1];

/** 제목 아래 소개 글의 첫 문장 */
function readSummary(markdown) {
  const intro = markdown.replace(/^# .+\n+(?:> .+\n+)?/, '').split('\n')[0];

  return readFirstSentence(intro.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'));
}

function renderIndex(files, components) {
  const notices = new Map(
    components.map((component) => [`${component.path}.md`, readNotice(component)])
  );
  const sections = SECTIONS.map(({ folder, title }) => {
    const links = [...files]
      .filter(([file]) => file.startsWith(`${folder}/`))
      .map(([file, text]) => {
        const notice = notices.get(file);

        return `- [${readDocTitle(text)}](${file})${notice ? ` (${notice.label})` : ''}: ${readSummary(text)}`;
      });

    return `## ${title}\n\n${links.join('\n')}`;
  });

  return `# ${PACKAGE}

> React와 Tailwind CSS v4로 만든 공용 UI 부품과 디자인 토큰. 맞는 부품을 아래에서 찾고, 그 부품의 문서를 읽은 뒤에 쓴다.

- 부품마다 자기 경로에서 가져온다. 링크에서 \`.md\`를 뺀 것이 그 경로다(\`atoms/button.md\` → \`${PACKAGE}/atoms/button\`). 한꺼번에 모아 내보내는 진입점(\`${PACKAGE}\`)은 없다.
- 앱의 맨 위에 \`UiTextsProvider\`가 있어야 한다. 없으면 스스로 글자를 보여 주는 부품이 오류를 낸다.
- 색은 토큰 클래스(\`bg-bg-neutral-muted\`, \`text-fg-critical\`)로 적는다. 이름은 [색 이름](colors.md)에 있는 것만 쓴다. 없는 이름은 오류 없이 색만 빠진다.
- 예제 코드는 그 자리에 쓰는 만큼만 적었다. 폼 부품(\`elements/form/*\`)은 React Hook Form의 \`FormProvider\` 안에, 툴팁은 \`TooltipProvider\` 안에 있어야 한다.
- 글 속의 "미리보기"는 그 자리에 있는 예제 코드를 그린 화면이다. 화면은 [Storybook](https://baechan.github.io/link-sphere_FE_NEW/storybook/)에서 본다.
- 공개 주소의 글은 저장소 최신 기준이라 설치한 버전과 다를 수 있다. 설치한 버전의 글은 \`node_modules/${PACKAGE}/dist/docs/\`에 있다.

## 시작하기

- [설치와 설정](getting-started.md): 설치, CSS 한 줄, Provider, 가져올 수 있는 경로, 포인트 색과 글자 바꾸기, Next.js에서 쓰는 법
- [색 이름](colors.md): 쓸 수 있는 색 클래스와 쓰는 곳

${sections.join('\n\n')}

## Optional

- [토큰 값 표](https://github.com/BAECHAN/link-sphere_FE_NEW/blob/main/docs/DESIGN-TOKENS.md): 색·글자·간격·반경의 이름과 값
`;
}

/**
 * 부품 문서를 모두 글로 바꾼다. 돌려주는 것은 파일 경로 → 내용이다(`llms.txt`, `getting-started.md`, `colors.md`, `atoms/button.md` …).
 */
export async function buildUiDocs({ components, readme, publicPaths, tokens, format }) {
  const idToPath = new Map(
    components.map((component) => [readTitle(component.story), component.path])
  );
  const docs = new Map();
  const problems = [];

  for (const component of components) {
    try {
      docs.set(
        `${component.path}.md`,
        await toMarkdown({ component, idToPath, publicPaths, format })
      );
    } catch (error) {
      problems.push(`${component.path}: ${error.message}`);
    }
  }

  if (problems.length > 0) {
    throw new Error(problems.join('\n'));
  }

  return new Map([
    ['llms.txt', renderIndex(docs, components)],
    ['getting-started.md', readme],
    ['colors.md', renderColors(tokens)],
    ...docs,
  ]);
}
