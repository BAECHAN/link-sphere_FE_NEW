// 포장본(packages/ui/dist)이 받는 쪽에서 쓸 수 있는 모양인지 본다(`pnpm pack:ui`, CI "공용 UI 포장본 검사와 예제 앱 빌드").
// 빌드는 성공해도 조용히 틀릴 수 있는 것만 본다. 묶음 전체의 형식은 이어서 도는 publint·attw가 본다.
// 배경: docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5 "포장본(dist)"
import { existsSync, globSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

const PACKAGE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(PACKAGE_DIR, 'src');
const DIST_DIR = path.join(PACKAGE_DIR, 'dist');
const SOURCE_CONDITION = '@baechan/source';
const manifest = JSON.parse(readFileSync(path.join(PACKAGE_DIR, 'package.json'), 'utf8'));

const problems = [];

/** 포장본에 들어가야 하는 원본. 스토리·테스트·테스트 도구·타입 선언 파일은 뺀다(vite.config.ts의 진입점과 같다) */
const sources = globSync('**/*.{ts,tsx}', {
  cwd: SRC_DIR,
  exclude: ['**/*.stories.tsx', '**/*.test.{ts,tsx}', 'test/**'],
});
const distFiles = new Set(globSync('**/*.{js,ts}', { cwd: DIST_DIR }));

// 1. 원본마다 .js와 .d.ts가 하나씩 있고, 그 밖의 파일(스토리·테스트·묶여 들어온 외부 패키지)이 없다
for (const source of sources) {
  const name = source.replace(/\.tsx?$/, '');

  for (const output of [`${name}.js`, `${name}.d.ts`]) {
    if (!distFiles.delete(output)) {
      problems.push(`dist/${output}가 없습니다(원본 src/${source}).`);
    }
  }
}

for (const extra of distFiles) {
  problems.push(`dist/${extra}에 맞는 원본이 없습니다. 묶음에 들어가면 안 되는 파일입니다.`);
}

// 2. 부품·Provider(.tsx)에만 첫 줄에 'use client'가 있다
for (const source of sources) {
  const output = path.join(DIST_DIR, source.replace(/\.tsx?$/, '.js'));

  if (!existsSync(output)) {
    continue;
  }

  const hasDirective = /^(['"])use client\1;?\n/.test(readFileSync(output, 'utf8'));

  if (hasDirective !== source.endsWith('.tsx')) {
    problems.push(
      hasDirective
        ? `src/${source}의 포장본에 'use client'가 있습니다. 서버 컴포넌트가 값을 읽지 못합니다.`
        : `src/${source}의 포장본 첫 줄에 'use client'가 없습니다.`
    );
  }
}

// 3. 외부 패키지 import(타입 포함)는 모두 package.json에 선언돼 있다 - 빠뜨리면 받는 쪽에서 해석되지 않는다
const declared = new Set([
  manifest.name,
  ...Object.keys(manifest.dependencies),
  ...Object.keys(manifest.peerDependencies),
]);

/** 포장본이 자기 패키지 이름으로 가져오는 경로(6번에서 본다) */
const selfImports = [];

for (const file of globSync('**/*.{js,ts}', { cwd: DIST_DIR })) {
  const { importedFiles } = ts.preProcessFile(readFileSync(path.join(DIST_DIR, file), 'utf8'));

  for (const { fileName } of importedFiles) {
    if (fileName.startsWith('.')) {
      continue;
    }

    const packageName = fileName
      .split('/')
      .slice(0, fileName.startsWith('@') ? 2 : 1)
      .join('/');

    if (packageName === manifest.name) {
      selfImports.push({ file, subpath: `.${fileName.slice(manifest.name.length)}` });
    }

    if (!declared.has(packageName)) {
      problems.push(
        `dist/${file}가 가져오는 ${packageName}이 packages/ui/package.json의 dependencies·peerDependencies에 없습니다.`
      );
    }
  }
}

// 4. 공개 경로(exports)가 가리키는 파일이 있다
for (const [subpath, target] of Object.entries(manifest.exports)) {
  const files = typeof target === 'string' ? [target] : Object.values(target);

  for (const file of files) {
    // `*`는 하위 폴더까지 맞는다(`./elements/*` → elements/form/FormInput)
    if (globSync(file.replace('*', '**/*'), { cwd: PACKAGE_DIR }).length === 0) {
      problems.push(`exports의 "${subpath}"가 가리키는 ${file}이 없습니다.`);
    }
  }
}

// 5. 묶음에 실리는 공개 경로(publishConfig.exports, pnpm pack이 exports 자리에 넣는다)는 exports에서 개발용 조건과 이 저장소만
//    쓰는 경로를 뺀 것이다. 원본(src)은 묶음에 없어 그 조건을 남기면 없는 파일을 가리킨다.
//    한 번 연 경로는 주 버전을 올려야 닫을 수 있어, 새 보조 함수나 레시피가 저절로 열리지 않게 여는 것만 적는다
const CLOSED_SUBPATHS = ['./recipes/*'];
const OPENED_FILES = {
  './lib/*': ['toast/toast', 'tailwind/utils', 'types/select-option', 'text/sentence'],
};

/** 개발용 조건을 빼고, 폴더를 통째로 열지 않는 경로면 `*` 자리에 파일 이름을 넣는다 */
function toPublicTarget(target, file) {
  if (typeof target === 'string') {
    return target;
  }

  return Object.fromEntries(
    Object.entries(target)
      .filter(([condition]) => condition !== SOURCE_CONDITION)
      .map(([condition, output]) => [condition, file ? output.replace('*', file) : output])
  );
}

const publicExports = Object.fromEntries(
  Object.entries(manifest.exports)
    .filter(([subpath]) => !CLOSED_SUBPATHS.includes(subpath))
    .flatMap(([subpath, target]) => {
      const files = OPENED_FILES[subpath];

      return files
        ? files.map((file) => [subpath.replace('*', file), toPublicTarget(target, file)])
        : [[subpath, toPublicTarget(target)]];
    })
);

if (JSON.stringify(publicExports) !== JSON.stringify(manifest.publishConfig.exports)) {
  problems.push(
    `package.json의 publishConfig.exports가 exports에서 "${SOURCE_CONDITION}"과 이 저장소만 쓰는 경로를 뺀 것과 다릅니다. 두 곳과 이 파일의 CLOSED_SUBPATHS·OPENED_FILES를 함께 고칩니다(순서도 같게).`
  );
}

// 6. 포장본이 자기 패키지 이름으로 가져오는 경로는 모두 열려 있다 - 닫혀 있으면 받는 쪽에서 타입이 조용히 any가 되거나 import가 실패한다
const isPublicSubpath = (subpath) =>
  Object.keys(manifest.publishConfig.exports).some((pattern) =>
    pattern.endsWith('*') ? subpath.startsWith(pattern.slice(0, -1)) : subpath === pattern
  );

for (const { file, subpath } of selfImports) {
  if (!isPublicSubpath(subpath)) {
    problems.push(
      `dist/${file}가 가져오는 ${manifest.name}${subpath.slice(1)}는 밖에 열리지 않은 경로입니다. 그 경로를 열거나 공개된 파일에서 쓰지 않게 고칩니다.`
    );
  }
}

// 7. 부품마다 AI가 읽을 글(dist/docs, scripts/generate-ui-docs.js가 만든다)이 있고, 목차와 글 안의 링크가 모두 열린다
const DOCS_DIR = path.join(DIST_DIR, 'docs');
const stories = globSync('**/*.stories.tsx', { cwd: SRC_DIR });
const docs = globSync('**/*.{md,txt}', { cwd: DOCS_DIR });

for (const name of ['llms.txt', ...stories.map((file) => file.replace('.stories.tsx', '.md'))]) {
  if (!docs.includes(name)) {
    problems.push(`dist/docs/${name}가 없습니다. 저장소 루트에서 pnpm pack:ui로 만듭니다.`);
  }
}

for (const file of docs) {
  const text = readFileSync(path.join(DOCS_DIR, file), 'utf8');

  for (const [, href] of text.matchAll(/\]\(([^)#:]+\.md)\)/g)) {
    if (!existsSync(path.join(DOCS_DIR, path.dirname(file), href))) {
      problems.push(`dist/docs/${file}의 링크 ${href}가 열리지 않습니다.`);
    }
  }
}

// 8. 창·메뉴·고르기 상자가 함께 쓰는 Radix 부품은 한 벌만 설치된다. 열린 창의 순서를 이 부품이 모듈 안에서 기억해서, 두 벌이면 창 안의
//    메뉴가 열리지 않고 Esc로 닫은 뒤 화면이 눌리지 않는다(2026-12-17 다른 프로젝트에서 재현). 정확한 버전으로 적으면 다른 버전의 Radix를
//    이미 쓰는 프로젝트에서 부품마다 따로 깔리므로 범위(^)로 적는다. `.npmrc`의 save-exact가 `pnpm add` 때 정확한 버전을 적으니 손으로 고친다
const SHARED_LAYER = '@radix-ui/react-dismissable-layer';
const layerDirs = new Set();

/** 패키지 폴더에서 Node가 찾는 순서로 의존성의 폴더를 찾는다. 설치되지 않은 것(선택 의존성)은 null이다 */
function findPackageDir(name, fromDir) {
  for (let dir = fromDir; dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', name);

    if (existsSync(candidate)) {
      return realpathSync(candidate);
    }
  }

  return null;
}

/** 이 패키지가 SHARED_LAYER를 쓰는지. 만난 SHARED_LAYER의 폴더는 layerDirs에 모은다 */
function usesSharedLayer(dir, seen = new Map()) {
  if (seen.has(dir)) {
    return seen.get(dir);
  }

  const { name, dependencies = {} } = readPackage(dir);

  seen.set(dir, name === SHARED_LAYER);

  if (name === SHARED_LAYER) {
    layerDirs.add(dir);
  }

  for (const dependency of Object.keys(dependencies)) {
    const dependencyDir = findPackageDir(dependency, dir);

    if (dependencyDir && usesSharedLayer(dependencyDir, seen)) {
      seen.set(dir, true);
    }
  }

  return seen.get(dir);
}

function readPackage(dir) {
  return JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8'));
}

for (const [dependency, range] of Object.entries(readPackage(PACKAGE_DIR).dependencies)) {
  const dependencyDir = findPackageDir(dependency, PACKAGE_DIR);

  if (dependencyDir && usesSharedLayer(dependencyDir) && !range.startsWith('^')) {
    problems.push(
      `dependencies의 ${dependency}가 "${range}"로 적혀 있습니다. 다른 버전의 Radix를 쓰는 프로젝트에서 ${SHARED_LAYER}가 여러 벌 깔리지 않게 "^"를 붙입니다.`
    );
  }
}

if (layerDirs.size !== 1) {
  problems.push(
    `${SHARED_LAYER}가 한 벌이어야 하는데 ${layerDirs.size}벌입니다(${[...layerDirs].map((dir) => readPackage(dir).version).join(', ')}). 이것을 쓰는 Radix 부품을 같은 때 나온 버전으로 함께 올립니다.`
  );
}

if (sources.length === 0) {
  problems.push('원본을 하나도 찾지 못했습니다. 검사 경로가 깨졌을 수 있습니다.');
}

if (problems.length > 0) {
  console.error(problems.map((problem) => `- ${problem}`).join('\n'));
  console.error(`\n포장본 검사 실패 ${problems.length}건`);
  process.exit(1);
}

console.log(`포장본 검사 통과 (원본 ${sources.length}개, 글 ${docs.length}개)`);
