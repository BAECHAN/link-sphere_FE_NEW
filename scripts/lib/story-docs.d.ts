// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트와 .storybook이 import할 때 쓰는 타입 선언(story-docs.js와 함께 고친다)
import type { ParserOptions, PropItem } from 'react-docgen-typescript';

interface DocumentedComponent {
  /** packages/ui/src나 src 아래 경로에서 확장자를 뺀 것(atoms/button) */
  path: string;
  mdx: string | null;
  /** 스토리 meta의 상태 태그 */
  status?: string | null;
  exports: {
    name: string;
    /** 부품에 적은 `@deprecated` 뒤의 글 */
    deprecated?: string;
    props: { name: string; description: string }[];
  }[];
}

export const DOC_SECTIONS: string[];
export const DOCGEN_OPTIONS: ParserOptions & {
  propFilter: (prop: Pick<PropItem, 'declarations'>) => boolean;
};
export function checkStoryDocs(input: {
  components: DocumentedComponent[];
  /** 앱 쪽(src) 문서면 true. 접근성 절이 없어도 되고 상태·폐기 표시를 보지 않는다 */
  isApp?: boolean;
}): {
  checked: number;
  problems: string[];
};
