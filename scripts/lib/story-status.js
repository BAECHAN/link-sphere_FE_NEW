// 공용 UI 패키지(packages/ui) 스토리의 상태 태그를 판정한다(scripts/check-story-status.js가 쓴다). 상태의 뜻과 Ready 조건은
// docs/DESIGN-SYSTEM-PRINCIPLES.md §4. 판정만 떼어 단위 테스트로 고정한다(src/test/scripts/story-status.test.ts).

/**
 * 상태 태그마다 보여 줄 이름과 한 줄 설명. 부품 문서의 배지(.storybook/ComponentStatus.tsx)와 AI가 읽을 글(ui-docs.js)이 같이 쓴다.
 * listLabel은 왼쪽 목록의 부품 이름 뒤에 붙인다(.storybook/manager.tsx). 대부분인 ready에는 붙이지 않아 다른 것만 눈에 띈다
 */
export const STATUS_INFO = {
  experimental: {
    label: 'Experimental',
    listLabel: '시험 중',
    description: '아직 써 보는 중이에요. 이름과 모양이 부 버전에서도 바뀔 수 있어요.',
  },
  ready: {
    label: 'Ready',
    listLabel: null,
    description: '쓰던 코드가 깨지거나 모양이 달라지는 변경은 주 버전에서만 해요.',
  },
  deprecated: {
    label: 'Deprecated',
    listLabel: '폐기 예정',
    description: '새로 쓰지 마세요. 다음 주 버전에서 없어져요.',
  },
};

export const STATUS_TAGS = Object.keys(STATUS_INFO);

const PACKAGE_STORY_PATH = './packages/ui/src/';

/** 스토리 파일의 meta에 적힌 상태. 없으면 null이다 */
export function readStatus(story) {
  const tags = /^ {2}tags: \[([^\]]*)\]/m.exec(story)?.[1] ?? '';

  return STATUS_TAGS.find((tag) => tags.includes(`'${tag}'`)) ?? null;
}

/** Storybook 목록에서 부품 이름 뒤에 붙일 말. 붙이지 않으면 null이다 */
export function readListLabel(tags) {
  const status = STATUS_TAGS.find((tag) => tags.includes(tag));

  return status ? STATUS_INFO[status].listLabel : null;
}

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
