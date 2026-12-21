import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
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

// 고친 스펙이 많으면 10번씩 돌리는 데 50분 가까이 걸린다(docs/TESTING.md "CI 연동"). 스텝의 셸을 그대로 실행하되
// 바뀐 파일을 읽는 mapfile과 Playwright를 부르는 pnpm만 가짜로 바꿔, 스펙 수마다 몇 번 도는지 본다.
// 많을 때는 고장 나면 핵심 기능을 못 쓰는 테스트(@critical)만 10번을 지킨다.
describe('ci.yml 바뀐 e2e 스펙 반복 실행', () => {
  const step = (jobsOf(readWorkflow('ci.yml')).get('e2e-extra') ?? '')
    .split(/^ {6}- /m)
    .find((text) => text.startsWith('name: 바뀐 e2e 스펙 반복 실행'));
  const script = step?.split(/^ {8}run: \|$/m)[1] ?? '';

  const runWith = (count: number) => {
    const specs = Array.from({ length: count }, (_, index) => `e2e/${index}.spec.ts`);
    const fakes = `mapfile() { specs=(${specs.join(' ')}); }\npnpm() { echo "pnpm $*"; }\n`;
    const output = execFileSync('bash', ['-e', '-c', fakes + script], { encoding: 'utf8' });

    return {
      run: `pnpm test:e2e ${specs.join(' ')}`,
      commands: output.split('\n').filter((line) => line.startsWith('pnpm ')),
    };
  };

  it.each([1, 10])('고친 스펙이 %i개면 모두 10번씩 재시도 없이 돌린다', (count) => {
    const { run, commands } = runWith(count);

    expect(commands).toEqual([`${run} --repeat-each=10 --retries=0`]);
  });

  it.each([11, 73])(
    '고친 스펙이 %i개면 @critical을 10번씩 먼저, 나머지를 2번씩 재시도 없이 돌린다',
    (count) => {
      const { run, commands } = runWith(count);

      expect(commands).toEqual([
        `${run} --grep @critical --pass-with-no-tests --repeat-each=10 --retries=0`,
        `${run} --grep-invert @critical --repeat-each=2 --retries=0`,
      ]);
    }
  );

  it('고친 스펙이 없으면 돌리지 않는다', () => {
    expect(runWith(0).commands).toEqual([]);
  });

  it('@critical은 15개까지만 붙인다(늘수록 반복이 다시 길어진다)', () => {
    const e2eDir = path.resolve(__dirname, '../../../e2e');
    const tags = readdirSync(e2eDir)
      .filter((name) => name.endsWith('.spec.ts'))
      .flatMap((name) => readFileSync(path.join(e2eDir, name), 'utf8').match(/@critical/g) ?? []);

    expect(tags.length).toBeGreaterThan(0);
    expect(tags.length).toBeLessThanOrEqual(15);
  });
});
