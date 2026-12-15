import { describe, expect, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 판정 규칙을 여기서 검증한다(선례: story-status.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { checkChangeset } from '../../../scripts/lib/changeset-check.js';

type Input = Parameters<typeof checkChangeset>[0];
type Bump = 'major' | 'minor' | 'patch';

/** `changeset status --output`이 쓰는 계획. 공용 UI 패키지를 올리는 changeset 하나를 담는다 */
function planWith(type: Bump) {
  return { changesets: [{ id: 'brave-cats', releases: [{ name: '@baechan/ui', type }] }] };
}

function check(input: Partial<Input>) {
  return checkChangeset({
    author: 'BAECHAN',
    baseVersion: '0.1.0',
    version: '0.1.0',
    changelog: '# @baechan/ui\n\n## 0.1.0\n',
    plan: planWith('patch'),
    ...input,
  });
}

describe('공용 UI 패키지 changeset 확인', () => {
  it.each<Bump>(['minor', 'patch'])('0.x에서 %s changeset이 있으면 통과한다', (type) => {
    expect(check({ plan: planWith(type) })).toEqual([]);
  });

  it('패키지를 고치지 않았거나 빈 changeset이면 통과한다', () => {
    expect(check({ plan: { changesets: [] } })).toEqual([]);
    expect(check({ plan: { changesets: [{ id: 'calm-dogs', releases: [] }] } })).toEqual([]);
  });

  it('패키지를 고쳤는데 changeset이 없으면 더하는 방법을 알린다', () => {
    const problems = check({ plan: null });

    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('pnpm changeset add');
    expect(problems[0]).toContain('--empty');
  });

  it('0.x에서 major는 막고 어느 파일인지 알린다', () => {
    const problems = check({ plan: planWith('major') });

    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('.changeset/brave-cats.md');
  });

  it('1.0.0부터는 major를 막지 않는다', () => {
    expect(check({ baseVersion: '1.0.0', version: '1.0.0', plan: planWith('major') })).toEqual([]);
  });

  it('Dependabot PR은 changeset이 없어도 통과한다', () => {
    expect(check({ author: 'dependabot[bot]', plan: null })).toEqual([]);
  });

  it('Dependabot PR에 사람이 더한 changeset은 똑같이 검사한다', () => {
    expect(check({ author: 'dependabot[bot]', plan: planWith('major') })).toHaveLength(1);
  });

  it('공용 UI 패키지가 아닌 이름을 적은 changeset은 막는다', () => {
    const problems = check({
      plan: {
        changesets: [{ id: 'brave-cats', releases: [{ name: 'link-sphere-fe', type: 'patch' }] }],
      },
    });

    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('.changeset/brave-cats.md');
  });

  describe('버전 PR(패키지 버전이 바뀐 PR)', () => {
    it('이력에 그 버전이 있으면 changeset이 없어도 통과한다', () => {
      expect(
        check({ version: '0.1.1', changelog: '# @baechan/ui\n\n## 0.1.1\n', plan: null })
      ).toEqual([]);
    });

    it('버전만 손으로 바꿔 이력에 없으면 막는다', () => {
      const problems = check({ version: '0.1.1', plan: null });

      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain('changeset version');
    });

    it('0.x에서 1.0.0으로 올리면 이력이 있어도 막는다', () => {
      expect(
        check({ version: '1.0.0', changelog: '# @baechan/ui\n\n## 1.0.0\n', plan: null })
      ).toHaveLength(1);
    });

    it('버전 번호가 앞부분만 같은 이력은 인정하지 않는다', () => {
      expect(
        check({ version: '0.1.1', changelog: '# @baechan/ui\n\n## 0.1.10\n', plan: null })
      ).toHaveLength(1);
    });
  });
});
