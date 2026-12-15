import { globSync } from 'node:fs';
import path from 'node:path';

import { defaultClientConditions, defineConfig } from 'vite';

// 포장본(dist)의 JS를 만드는 설정. 타입(.d.ts)은 tsconfig.build.json이 만든다(`pnpm --filter @baechan/ui build`).
// 이 앱은 포장본을 읽지 않는다 - 늘 원본(src)을 읽고, 포장본은 예제 앱(examples/next)과 저장소 밖 프로젝트가 읽는다
// (docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5).
const SRC_DIR = path.resolve(__dirname, 'src');
const PACKAGE_NAME = '@baechan/ui';

const entries = globSync('**/*.{ts,tsx}', {
  cwd: SRC_DIR,
  exclude: ['**/*.stories.tsx', '**/*.test.{ts,tsx}', 'test/**'],
}).map((file) => path.join(SRC_DIR, file));

/** 패키지 밖에서 오는 import인가. 패키지가 자기를 이름으로 가리키는 import는 안의 파일이라 함께 묶는다 */
function isExternal(id: string): boolean {
  if (id.startsWith('.') || path.isAbsolute(id)) {
    return false;
  }

  return id !== PACKAGE_NAME && !id.startsWith(`${PACKAGE_NAME}/`);
}

export default defineConfig({
  resolve: {
    conditions: ['@baechan/source', ...defaultClientConditions],
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
    minify: false,
    lib: { entry: entries, formats: ['es'] },
    rollupOptions: {
      external: isExternal,
      output: {
        // 원본 파일마다 하나씩 낸다 - 받는 쪽이 쓰는 부품만 가져가고, 파일 맨 앞의 'use client'가 그 부품에만 걸린다
        preserveModules: true,
        preserveModulesRoot: SRC_DIR,
        entryFileNames: '[name].js',
        // 부품·Provider(.tsx)에만 붙인다. 보조 함수·토큰 목록·문구 데이터(.ts)에 붙이면 서버 컴포넌트가 그 값을 읽지 못한다
        // (https://react.dev/reference/rsc/use-client). 소스에는 적지 않는다 - eslint.config.js가 막는다
        banner: (chunk) => (chunk.facadeModuleId?.endsWith('.tsx') ? "'use client';\n" : ''),
      },
    },
  },
});
