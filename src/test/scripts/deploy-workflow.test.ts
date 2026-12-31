import { describe, expect, it } from 'vitest';
import { jobsOf, readWorkflow } from '@/test/workflow-jobs';

// FE 버킷의 og-thumbnails/는 BE가 쓰는 곳이다(줄인 og:image 사본, docs/plans/2026-11-25-og-thumbnail.md).
// 배포의 --delete 동기화가 이 접두사를 빼지 않으면 배포할 때마다 사본이 전부 지워진다.
// uploads/도 BE가 쓴다(회원이 올린 이미지, docs/plans/2026-12-15-image-upload-main.md).
const BE_OWNED_PREFIXES = ['og-thumbnails/', 'uploads/'];

/** deploy.yml의 `aws s3 sync` 명령을 줄 이음(`\`)을 풀어 실행 순서대로 한 줄씩 돌려준다 */
function syncCommandsOf(workflow: string): string[] {
  return workflow
    .replace(/\\\n\s*/g, ' ')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('aws s3 sync'));
}

describe('deploy.yml S3 업로드', () => {
  const syncCommands = syncCommandsOf(readWorkflow('deploy.yml'));
  const commands = syncCommands.filter((command) => command.includes('--delete'));

  it('--delete 동기화가 하나 이상 있다(없으면 아래 검사가 아무것도 보지 않는다)', () => {
    expect(commands.length).toBeGreaterThan(0);
  });

  it.each(BE_OWNED_PREFIXES)('--delete 동기화는 모두 %s를 지우지 않는다', (prefix) => {
    for (const command of commands) {
      expect(command).toContain(`--exclude "${prefix}*"`);
    }
  });

  // 뒤에 올리면 --delete 동기화가 먼저 캐시 기간 없이 올리고, 같은 파일이라 건너뛰어 헤더가 붙지 않는다
  it('봇 프로필 사진은 1년 캐시로, --delete 동기화보다 먼저 올린다', () => {
    const botsIndex = syncCommands.findIndex((command) => command.includes(' dist/bots/ '));

    expect(botsIndex).toBeGreaterThanOrEqual(0);
    expect(syncCommands[botsIndex]).toContain(
      '--cache-control "public, max-age=31536000, immutable"'
    );
    expect(botsIndex).toBeLessThan(
      syncCommands.findIndex((command) => command.includes('--delete'))
    );

    for (const command of commands) {
      expect(command).toContain('--exclude "bots/*"');
    }
  });
});

/** 잡 본문을 스텝으로 나눈다 */
function stepsOf(job: string): string[] {
  return job.split(/^ {6}- /m).slice(1);
}

/** 스텝이 실행하는 한 줄 명령. `run: |`처럼 여러 줄이면 undefined다 */
function commandOf(step: string): string | undefined {
  return step.match(/^ {8}run: ([^|\n].*)$/m)?.[1];
}

// verify 잡은 PR CI의 check 잡이 같은 코드를 통과시켰다는 기록이 있으면 검사를 건너뛴다(docs/DEPLOY.md
// "배포 전 재검사 건너뛰기"). 아래가 어긋나면 아무도 하지 않은 검사를 한 것으로 치고 배포한다.
describe('deploy.yml 재검사 건너뛰기', () => {
  const recheck = stepsOf(jobsOf(readWorkflow('deploy.yml')).get('verify') ?? '');
  const prCheck = stepsOf(jobsOf(readWorkflow('ci.yml')).get('check') ?? '');
  const lookup = recheck.findIndex((step) => step.includes('verified-code.js --check'));
  const skippable = recheck.slice(lookup + 1);

  it('건너뛸 수 있는 명령은 모두 PR CI의 check 잡도 실행한다', () => {
    const commands = skippable.map(commandOf).filter((command) => command !== undefined);

    expect(commands).toEqual(['pnpm install --frozen-lockfile', 'pnpm check', 'pnpm test']);
    expect(prCheck.map(commandOf)).toEqual(expect.arrayContaining(commands));
  });

  it('PR CI는 다른 검사가 모두 끝난 뒤에만 기록을 남긴다', () => {
    const names = prCheck.map((step) => step.match(/^name: (.*)$/m)?.[1]);

    expect(names.slice(-2)).toEqual(['검사한 코드 기록', '검사한 코드 기록 올리기']);
    expect(prCheck.at(-2)).toContain('verified-code.js --record');
    expect(prCheck.at(-1)).toContain('name: ${{ steps.verified-code.outputs.name }}');
    // always()·!cancelled() 같은 조건이 붙으면 앞 검사가 실패해도 기록이 남는다
    expect(prCheck.at(-2)).not.toMatch(/^ {8}if:/m);
  });

  it('PR CI의 검사 스텝은 실패해도 넘어가게 두지 않는다(기록이 거짓이 된다)', () => {
    const commands = skippable.map(commandOf);
    const required = prCheck.filter((step) => commands.includes(commandOf(step) ?? ''));

    expect(required).toHaveLength(3);

    for (const step of required) {
      expect(step).not.toMatch(/continue-on-error|^ {8}if:/m);
    }
  });

  it('확인 스텝은 push일 때만 돌고, 실패해도 배포를 막지 않는다', () => {
    expect(recheck[lookup]).toMatch(/^ {8}id: verified-code$/m);
    expect(recheck[lookup]).toMatch(/^ {8}if: github\.event_name == 'push'$/m);
    expect(recheck[lookup]).toMatch(/^ {8}continue-on-error: true$/m);
  });

  it('확인 뒤의 스텝은 확인됐을 때만 건너뛴다(값이 없으면 돈다)', () => {
    expect(skippable).toHaveLength(5);

    for (const step of skippable) {
      expect(step).toMatch(/^ {8}if: steps\.verified-code\.outputs\.verified != 'true'$/m);
    }
  });
});
