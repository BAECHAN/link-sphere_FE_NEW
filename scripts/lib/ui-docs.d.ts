// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트가 import할 때 쓰는 타입 선언(ui-docs.js와 함께 고친다)
interface DocumentedExport {
  name: string;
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
  /** 코드의 서식을 맞춘다 */
  format: (code: string) => Promise<string>;
}): Promise<Map<string, string>>;
