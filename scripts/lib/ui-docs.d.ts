// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트가 import할 때 쓰는 타입 선언(ui-docs.js와 함께 고친다)
interface DocumentedExport {
  name: string;
  /** 부품에 적은 `@deprecated` 뒤의 글 */
  deprecated?: string;
  props: {
    name: string;
    type: { name: string; value?: { value: string }[] };
    required: boolean;
    defaultValue: { value: string } | null;
    description: string;
  }[];
}

interface DocumentedComponent {
  /** packages/ui/src 아래 경로에서 확장자를 뺀 것(atoms/button) */
  path: string;
  mdx: string;
  story: string;
  /** 스토리 meta의 상태 태그 */
  status?: string | null;
  exports: DocumentedExport[];
}

export function renderStory(
  source: string,
  name: string,
  options: { components: DocumentedExport[]; format: (code: string) => Promise<string> }
): Promise<string>;
export function buildUiDocs(input: {
  components: DocumentedComponent[];
  readme: string;
  /** 패키지 밖에 열린 경로(package.json의 publishConfig.exports) */
  publicPaths: string[];
  /** 생성된 토큰 목록(packages/ui/src/generated/tokens.gen.ts). 의미 색(color)만 쓴다 */
  tokens: { id: string; group: string; name: string; cssVar: string; description: string | null }[];
  /** 코드의 서식을 맞춘다 */
  format: (code: string) => Promise<string>;
}): Promise<Map<string, string>>;
