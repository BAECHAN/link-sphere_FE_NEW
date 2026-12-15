// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트가 import할 때 쓰는 타입 선언(changeset-check.js와 함께 고친다)
interface ReleasePlan {
  changesets: { id: string; releases: { name: string; type: string }[] }[];
}

export function checkChangeset(input: {
  /** PR을 연 계정. 로컬에서는 없다 */
  author?: string;
  /** 갈라져 나온 커밋의 패키지 버전 */
  baseVersion: string;
  /** 지금 패키지 버전 */
  version: string;
  /** packages/ui/CHANGELOG.md 내용 */
  changelog: string;
  /** `changeset status --output`의 결과. changeset이 빠졌거나 읽지 못해 명령이 실패했으면 null */
  plan: ReleasePlan | null;
}): string[];
