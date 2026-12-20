import { describe, expect, it } from 'vitest';
import { jobsOf, readWorkflow } from '@/test/workflow-jobs';

// main 규칙셋은 `e2e`라는 이름의 체크 하나만 본다. e2e를 여러 잡으로 나눴으니, 그 잡이 나머지를 모두 기다렸다가
// 하나라도 성공이 아니면 실패해야 병합이 막힌다(docs/CI-CHECK-GATE.md §6).
describe('ci.yml e2e 나누기', () => {
  const jobs = jobsOf(readWorkflow('ci.yml'));
  const gate = jobs.get('e2e') ?? '';
  const parts = [...jobs.keys()].filter((name) => name.startsWith('e2e-'));

  it('필수 체크 e2e가 나눈 잡을 모두 기다린다', () => {
    const needs = gate.match(/^ {4}needs: \[(.*)\]$/m)?.[1]?.split(', ') ?? [];

    expect(parts.length).toBeGreaterThan(0);
    expect(needs.sort()).toEqual([...parts].sort());
  });

  it('앞 잡이 실패해도 e2e는 건너뛰지 않고 돈다', () => {
    expect(gate).toMatch(/^ {4}if: always\(\)$/m);
  });

  it('e2e는 나눈 잡의 결과가 모두 success일 때만 통과한다', () => {
    const variables = parts.map(
      (name) => gate.match(new RegExp(`(\\w+): \\$\\{\\{ needs\\.${name}\\.result \\}\\}`))?.[1]
    );
    const command = gate.trim().split('\n').at(-1)?.trim();

    expect(command).toBe(variables.map((name) => `[ "$${name}" = 'success' ]`).join(' && '));
  });

  it('나눈 수는 matrix 개수를 따라간다(따로 적으면 일부 테스트가 빠질 수 있다)', () => {
    const shard = jobs.get('e2e-shard') ?? '';
    const numbers = shard.match(/^ {8}shard: \[(.*)\]$/m)?.[1]?.split(', ') ?? [];

    expect(numbers.length).toBeGreaterThan(0);
    expect(numbers).toEqual(numbers.map((_, index) => String(index + 1)));
    expect(shard).toContain(
      'pnpm test:e2e --shard=${{ matrix.shard }}/${{ strategy.job-total }}\n'
    );
  });
});
