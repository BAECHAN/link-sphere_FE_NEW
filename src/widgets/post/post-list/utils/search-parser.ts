export interface SearchParams {
  category?: string;
  nickname?: string;
  author?: string;
  search?: string;
}

/**
 * 작성자 표기. `#닉네임`은 닉네임에 그 글자가 든 회원(부분 일치), 따옴표로 감싼 `#"닉네임"`은 닉네임이 정확히 같은
 * 회원이다(BE `author`). 따옴표는 Google 검색의 "정확히 이 말" 표기를 따랐다. 카드의 작성자 이름을 누르면 이 표기로
 * 검색한다(usePostCard.handleAuthorClick, docs/SEARCH.md). 닉네임에는 따옴표·공백이 들어갈 수 없어 짝이 맞는 경우만 본다.
 */
const EXACT_NICKNAME_TAG = /^#"([^"]+)"$/;

/**
 * 태그(`@`·`#`)는 문자열 시작이나 공백 뒤에서만 시작하고, 다음 공백 또는 다음 @/# 에서 끝난다.
 * - 시작 경계: `hong@example.com`의 @를 태그로 오인하지 않기 위함
 * - 끝 경계:   `@a@b`처럼 붙여 쓴 태그를 각각으로 읽기 위함
 * 두 상수 모두 g 플래그지만 match/replace에만 쓴다(둘 다 lastIndex를 0으로 리셋한다).
 * test()/exec()에 쓰면 호출 간 상태가 남으므로 쓰지 않는다.
 */
const TAG_RUN = /(?:^|\s)(?:[@#][^\s@#]+)+/g;
const TAG_TOKEN = /[@#][^\s@#]+/g;

/** 검색어에서 @·# 태그(`#"닉네임"` 포함)를 등장 순서대로 추출한다. 예: '리액트 @A@B' -> ['@A', '@B'] */
export const extractSearchTags = (query: string): string[] =>
  (query.match(TAG_RUN) ?? []).flatMap((run) => run.match(TAG_TOKEN) ?? []);

/**
 * 검색어에서 @카테고리, #닉네임, #"닉네임" 태그를 추출합니다.
 * 예: '@DevOps #테스트 #"DevKim" 리액트' -> { category: 'DevOps', nickname: '테스트', author: 'DevKim', search: '리액트' }
 */
export const parseSearchQuery = (query: string): SearchParams => {
  if (!query) {
    return {};
  }

  const tags = extractSearchTags(query);

  // @로 시작하는 태그를 제거하고 콤마로 연결
  const categoryTags = tags.filter((tag) => tag.startsWith('@'));
  const category = categoryTags.length
    ? categoryTags.map((tag) => tag.substring(1)).join(',')
    : undefined;

  // #으로 시작하는 태그를 제거하고 콤마로 연결
  // 주의: 백엔드는 이 콤마 구분 문자열을 split하지 않고 LIKE 패턴 전체에 그대로 넣는다
  // (BE PostRepositoryImpl.kt의 buildPredicates, nickname 조건) - 즉 닉네임을 2개 이상
  // 지정하면 결과가 0건이 된다.
  // 알려진 백엔드 버그이며 이 함수의 책임 밖이다 (docs/SEARCH.md §11 참고)
  const nicknameTags = tags.filter((tag) => tag.startsWith('#') && !EXACT_NICKNAME_TAG.test(tag));
  const nickname = nicknameTags.length
    ? nicknameTags.map((tag) => tag.substring(1)).join(',')
    : undefined;

  // #"닉네임"은 BE가 쉼표로 나눠 그중 누구의 글이든 돌려준다(#닉네임과 달리 여러 개도 된다)
  const authorNames = tags.flatMap((tag) => tag.match(EXACT_NICKNAME_TAG)?.[1] ?? []);
  const author = authorNames.length ? authorNames.join(',') : undefined;

  // @카테고리, #닉네임 부분을 모두 제거하고 남은 문자열을 검색어로 사용
  const search = query.replace(TAG_RUN, ' ').replace(/\s+/g, ' ').trim() || undefined;

  return {
    category,
    nickname,
    author,
    search,
  };
};
