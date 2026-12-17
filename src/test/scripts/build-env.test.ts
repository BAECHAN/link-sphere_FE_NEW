import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { findEmptyNames, readRequiredNames } from '../../../scripts/lib/build-env.js';

const ROOT = path.resolve(__dirname, '../../..');
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');

/** 워크플로에서 이름이 `name`인 스텝의 본문을 주석 줄을 빼고 돌려준다 */
function stepBody(workflow: string, name: string): string {
  const [, rest = ''] = workflow.split(`      - name: ${name}\n`);
  const [body = ''] = rest.split(/^ {6}- /m);

  return body
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n');
}

describe('readRequiredNames', () => {
  it('?가 없는 VITE_ 이름만 필수로 읽는다', () => {
    const source = `
interface ImportMetaEnv {
  readonly VITE_OPTIONAL?: string;
  readonly VITE_FIRST: string;
  VITE_SECOND_2: string;
}
`;

    expect(readRequiredNames(source)).toEqual(['VITE_FIRST', 'VITE_SECOND_2']);
  });

  it('주석에 적은 이름과 다른 인터페이스의 이름은 읽지 않는다', () => {
    const source = `
interface ImportMetaEnv {
  // readonly VITE_COMMENTED: string;
  readonly VITE_REAL: string;
}

interface Other {
  readonly VITE_OTHER: string;
}
`;

    expect(readRequiredNames(source)).toEqual(['VITE_REAL']);
  });

  it('필수 이름을 하나도 못 찾으면 던진다(빈 목록으로 조용히 통과하지 않는다)', () => {
    expect(() => readRequiredNames('interface Renamed { readonly VITE_A: string; }')).toThrow(
      /필수 환경 변수/
    );
  });
});

describe('findEmptyNames', () => {
  it('없거나, 빈 글자거나, 공백뿐인 이름만 돌려준다', () => {
    const env = { VITE_OK: 'value', VITE_BLANK: '', VITE_SPACE: ' \n' };

    expect(findEmptyNames(['VITE_OK', 'VITE_BLANK', 'VITE_SPACE', 'VITE_NONE'], env)).toEqual([
      'VITE_BLANK',
      'VITE_SPACE',
      'VITE_NONE',
    ]);
  });
});

describe('check-build-env.js', () => {
  const names = readRequiredNames(read('src/vite-env.d.ts'));
  const filled = Object.fromEntries(names.map((name) => [name, `fake-value-of-${name}`]));
  const run = (env: Record<string, string>) =>
    spawnSync(process.execPath, [path.join(ROOT, 'scripts/check-build-env.js')], {
      env,
      encoding: 'utf8',
    });

  it('필수 값이 모두 있으면 통과한다', () => {
    const result = run(filled);

    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });

  it('하나가 비면 그 이름만 알리고 실패하며, 다른 값은 출력하지 않는다', () => {
    const result = run({ ...filled, VITE_FIREBASE_VAPID_KEY: '' });
    const output = result.stdout + result.stderr;

    expect(result.status).toBe(1);
    expect(output).toContain('::error::');
    expect(names.filter((name) => output.includes(name))).toEqual(['VITE_FIREBASE_VAPID_KEY']);
    expect(output).not.toContain('fake-value-of-');
  });
});

describe('deploy.yml Build 스텝', () => {
  const build = stepBody(read('.github/workflows/deploy.yml'), 'Build');

  it('빌드하기 전에 값 검사를 돌린다', () => {
    const check = build.indexOf('node scripts/check-build-env.js');

    expect(check).toBeGreaterThan(-1);
    expect(build.indexOf('pnpm build')).toBeGreaterThan(check);
  });

  it.each(readRequiredNames(read('src/vite-env.d.ts')))('%s를 Secret에서 받는다', (name) => {
    expect(build).toContain(`${name}: \${{ secrets.${name} }}`);
  });
});
