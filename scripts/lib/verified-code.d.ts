// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트가 import할 때 쓰는 타입 선언(verified-code.js와 함께 고친다)
export const IGNORED_PATHS: string[];

export interface VerifiedCodeArtifact {
  name: string;
  expired: boolean;
  workflow_run: { id: number; head_repository_id: number } | null;
}

export function fingerprintOf(tree: string): string;

export function artifactNameOf(fingerprint: string): string;

export function findTrustedRecord(
  artifacts: VerifiedCodeArtifact[],
  name: string,
  repositoryId: number
): VerifiedCodeArtifact | undefined;
