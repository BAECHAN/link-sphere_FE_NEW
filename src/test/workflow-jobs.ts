import { readFileSync } from 'node:fs';
import path from 'node:path';

/** `.github/workflows/`의 파일을 글자 그대로 읽는다 */
export function readWorkflow(name: string): string {
  return readFileSync(path.resolve(__dirname, '../../.github/workflows', name), 'utf8');
}

/** 주석 줄을 뺀 워크플로를 잡 이름 → 본문으로 나눈다 */
export function jobsOf(source: string): Map<string, string> {
  const code = source
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n');
  const body = code.split(/^jobs:$/m)[1] ?? '';
  const parts = body.split(/^ {2}([a-z][\w-]*):$/m).slice(1);
  const jobs = new Map<string, string>();

  for (let index = 0; index < parts.length; index += 2) {
    jobs.set(parts[index] ?? '', parts[index + 1] ?? '');
  }

  return jobs;
}
