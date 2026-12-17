import type { StorybookConfig } from '@storybook/react-vite';
import path from 'path';
import remarkGfm from 'remark-gfm';
import { fileURLToPath } from 'url';
import { DOCGEN_OPTIONS } from '../scripts/lib/story-docs.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const config: StorybookConfig = {
  // 공용 UI 패키지(packages/ui)로 옮긴 부품의 스토리도 이 Storybook 하나가 함께 읽는다. 제목은 옮기기 전과
  // 같은 Shared/UI/...로 둔다(eslint.config.js custom-storybook/title-matches-path, docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5)
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
    '../packages/ui/src/**/*.mdx',
    '../packages/ui/src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
  addons: [
    '@chromatic-com/storybook',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    {
      name: '@storybook/addon-docs',
      options: {
        // MDX에서 표를 쓰려면 필요하다(https://storybook.js.org/docs/writing-docs/mdx#markdown-tables-arent-rendering-correctly)
        mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } },
      },
    },
  ],
  framework: '@storybook/react-vite',
  typescript: {
    // 기본값(react-docgen)은 cva로 만든 variant의 선택지를 string으로만 보여 준다
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      ...DOCGEN_OPTIONS,
      tsconfigPath: path.resolve(__dirname, 'tsconfig.docgen.json'),
    },
  },
  viteFinal: async (config) => {
    if (config.resolve) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@': path.resolve(__dirname, '../src'),
      };
    }

    return config;
  },
};

export default config;
