// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트와 .storybook이 import할 때 쓰는 타입 선언(story-docs.js와 함께 고친다)
import type { ParserOptions, PropItem } from 'react-docgen-typescript';

interface DocumentedComponent {
  /** packages/ui/src 아래 경로에서 확장자를 뺀 것(atoms/button) */
  path: string;
  mdx: string | null;
  exports: { name: string; props: { name: string; description: string }[] }[];
}

export const DOC_SECTIONS: string[];
export const DOCGEN_OPTIONS: ParserOptions & {
  propFilter: (prop: Pick<PropItem, 'declarations'>) => boolean;
};
export function checkStoryDocs(input: { components: DocumentedComponent[]; notYet: string[] }): {
  checked: number;
  problems: string[];
};
