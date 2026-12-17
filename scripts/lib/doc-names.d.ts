// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트가 import할 때 쓰는 타입 선언(doc-names.js와 함께 고친다)
interface DocNameException {
  /** 저장소 루트 기준 문서 경로 */
  doc: string;
  /** 문서에 적힌 그대로의 파일 이름 */
  file: string;
  name: string;
  reason: string;
}

export const DOC_NAME_EXCEPTIONS: DocNameException[];

export function isLivingDoc(path: string): boolean;

export function checkDocNames(input: {
  docs: { path: string; markdown: string }[];
  /** 저장소의 파일 경로 */
  files: string[];
  readFile: (path: string) => string;
  exceptions: DocNameException[];
}): {
  stale: {
    doc: string;
    line: number;
    file: string;
    name: string;
    /** 그 이름이 지금 있는 파일(3개까지) */
    foundIn: string[];
  }[];
  unusedExceptions: DocNameException[];
};

export function findRemovedNames(input: {
  /** `git diff` 출력 */
  diff: string;
  /** 지금 코드 전체를 이어 붙인 글 */
  code: string;
}): string[];
