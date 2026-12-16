// 공용 UI 패키지(packages/ui) 스토리의 상태 태그를 판정한다(scripts/check-story-status.js가 쓴다). 상태의 뜻과 Ready 조건은
// docs/DESIGN-SYSTEM-PRINCIPLES.md §4. 판정만 떼어 단위 테스트로 고정한다(src/test/scripts/story-status.test.ts).

export const STATUS_TAGS = ['experimental', 'ready', 'deprecated'];

const PACKAGE_STORY_PATH = './packages/ui/src/';

/**
 * Storybook 정적 빌드의 index.json에서 패키지 스토리마다 상태 태그가 정확히 하나인지 본다.
 * index.json의 tags는 프로젝트·부품·스토리 세 곳의 태그를 합치고 `!태그`로 뺀 결과라, 소스를 읽지 않고 최종 값을 본다.
 */
export function checkStoryStatus(index) {
  // 문서 페이지(docs)는 세지 않는다 - 시작하기처럼 부품이 아닌 문서에는 상태가 없다
  const stories = Object.values(index.entries).filter(
    (entry) => entry.type !== 'docs' && entry.importPath.startsWith(PACKAGE_STORY_PATH)
  );
  const problems = stories.flatMap((entry) => {
    const found = STATUS_TAGS.filter((tag) => entry.tags.includes(tag));

    if (found.length === 1) {
      return [];
    }

    const reason =
      found.length === 0
        ? '상태 태그가 없습니다'
        : `상태 태그가 ${found.length}개입니다(${found.join(', ')})`;

    return [`${entry.importPath} "${entry.name}": ${reason}`];
  });

  return { checked: stories.length, problems };
}
