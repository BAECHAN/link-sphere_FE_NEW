// `node scripts/generate-ui-docs.js <출력 폴더>`
//   공용 UI 패키지의 부품 문서를 AI가 읽을 글로 바꿔 출력 폴더에 쓴다. 목차는 llms.txt, 부품마다 .md 하나, 색 이름은 colors.md다.
//   `pnpm pack:ui`가 packages/ui/dist/docs에, deploy-storybook.yml이 공개 주소(/ui/)에 만든다. 저장소에는 커밋하지 않는다.
//   바꾸는 규칙은 lib/ui-docs.js, 배경은 docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5 "AI가 읽을 글".
import fs from 'node:fs';
import path from 'node:path';
import prettier from 'prettier';
import { TOKENS } from '../packages/ui/src/generated/tokens.gen.ts';
import { readUiComponents } from './lib/read-ui-components.js';
import { buildUiDocs } from './lib/ui-docs.js';

const outDir = process.argv[2];

if (!outDir) {
  console.error('출력 폴더를 적어 주세요: node scripts/generate-ui-docs.js <출력 폴더>');
  process.exit(1);
}

const prettierOptions = await prettier.resolveConfig('packages/ui/src/index.tsx');
const manifest = JSON.parse(fs.readFileSync('packages/ui/package.json', 'utf8'));

try {
  const files = await buildUiDocs({
    components: readUiComponents(),
    readme: fs.readFileSync('packages/ui/README.md', 'utf8'),
    publicPaths: Object.keys(manifest.publishConfig.exports),
    tokens: TOKENS,
    format: (code) => prettier.format(code, { ...prettierOptions, parser: 'typescript' }),
  });

  for (const [file, text] of files) {
    const target = path.join(outDir, file);

    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
  }

  console.log(`공용 UI 글 ${files.size}개를 ${outDir}에 만들었습니다.`);
} catch (error) {
  console.error(`공용 UI 부품 문서를 글로 바꾸지 못했습니다(packages/ui/src/ 아래 경로):`);
  console.error(error.message);
  process.exit(1);
}
