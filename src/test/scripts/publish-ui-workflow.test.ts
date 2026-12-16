import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// npm은 "이 저장소의 publish-ui.yml이 환경 npm에서 올리는 것"을 믿는다(신뢰할 게시자, docs/DEPLOY.md
// "공용 UI 패키지 게시 (npm)"). 그래서 게시 권한(id-token: write)이 있는 잡에서 저장소나 의존성의 코드가 돌면
// 그 코드가 패키지를 올릴 수 있다. 파일 이름과 환경 이름은 npm에 등록한 값이라 바꾸면 게시가 실패한다.
const workflow = readFileSync(
  path.resolve(__dirname, '../../../.github/workflows/publish-ui.yml'),
  'utf8'
);

/** 주석 줄을 뺀 워크플로를 잡 이름 → 본문으로 나눈다 */
function jobsOf(source: string): Map<string, string> {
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

describe('publish-ui.yml 게시 권한', () => {
  const jobs = jobsOf(workflow);
  const publish = jobs.get('publish') ?? '';

  it('묶기·게시·태그 잡으로 나뉜다', () => {
    expect([...jobs.keys()]).toEqual(['pack', 'publish', 'tag']);
  });

  it('id-token: write는 publish 잡에만 있다', () => {
    const holders = [...jobs].filter(([, body]) => body.includes('id-token: write'));

    expect(holders.map(([name]) => name)).toEqual(['publish']);
    expect(workflow.split(/^jobs:$/m)[0]).not.toMatch(/^\s*id-token:/m);
    expect(workflow).not.toContain('write-all');
  });

  it('publish 잡은 Node 준비와 묶음 내려받기 액션만 쓴다(체크아웃 없음)', () => {
    const actions = [...publish.matchAll(/uses: ([\w./-]+)@/g)].map((match) => match[1]);

    expect(actions.sort()).toEqual(['actions/download-artifact', 'actions/setup-node']);
  });

  it('publish 잡이 실행하는 명령은 묶음을 올리는 npm publish 하나다(설치·빌드 없음)', () => {
    const commands = [...publish.matchAll(/run: (.*)$/gm)].map((match) => match[1]);

    expect(commands).toHaveLength(1);
    expect(commands[0]).toMatch(/^npm publish \.\/baechan-ui\.tgz( --[\w=-]+( \w+)?)*$/);
  });

  it('publish 잡은 main만 쓸 수 있는 환경 npm에서 돈다', () => {
    expect(publish).toMatch(/^ {4}environment: npm$/m);
  });

  it('저장소 비밀을 쓰지 않는다(npm 토큰 없이 게시)', () => {
    expect(workflow).not.toContain('secrets.');
  });

  it('패키지 Release가 앱의 Latest를 차지하지 않는다', () => {
    expect(jobs.get('tag')).toContain('--latest=false');
  });
});
