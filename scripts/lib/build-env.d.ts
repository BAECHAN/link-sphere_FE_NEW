// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트가 import할 때 쓰는 타입 선언(build-env.js와 함께 고친다)
export function readRequiredNames(source: string): string[];

export function findEmptyNames(names: string[], env: Record<string, string | undefined>): string[];
