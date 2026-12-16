import { describe, expect, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 판정 규칙을 여기서 검증한다(선례: pr-body.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { checkStoryStatus } from '../../../scripts/lib/story-status.js';

const PACKAGE_STORY = './packages/ui/src/atoms/button.stories.tsx';

function check(tags: string[], importPath = PACKAGE_STORY) {
  return checkStoryStatus({ entries: { story: { importPath, name: 'Default', tags } } });
}

describe('패키지 스토리의 상태 태그', () => {
  it.each(['experimental', 'ready', 'deprecated'])('%s 하나면 통과한다', (status) => {
    expect(check(['dev', 'autodocs', status])).toEqual({ checked: 1, problems: [] });
  });

  it('하나도 없으면 어느 파일의 어느 스토리인지 알린다', () => {
    expect(check(['dev', 'autodocs']).problems).toEqual([
      `${PACKAGE_STORY} "Default": 상태 태그가 없습니다`,
    ]);
  });

  it('둘 이상이면 무엇이 겹쳤는지 알린다', () => {
    expect(check(['experimental', 'ready']).problems).toEqual([
      `${PACKAGE_STORY} "Default": 상태 태그가 2개입니다(experimental, ready)`,
    ]);
  });

  it('부품이 아닌 문서 페이지는 세지 않는다', () => {
    const docs = {
      type: 'docs' as const,
      importPath: './packages/ui/src/getting-started.mdx',
      name: 'Docs',
      tags: ['dev', 'unattached-mdx'],
    };

    expect(checkStoryStatus({ entries: { docs } })).toEqual({ checked: 0, problems: [] });
  });

  it('앱 스토리는 세지 않는다', () => {
    expect(check(['dev'], './src/shared/ui/tokens/DesignTokens.stories.tsx')).toEqual({
      checked: 0,
      problems: [],
    });
  });
});
