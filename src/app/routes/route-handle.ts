/** 화면이 있는 라우트가 `handle`에 적는 값. 빠뜨리면 page-coverage.test.ts가 실패한다 */
export interface RouteHandle {
  /** 브라우저 탭 제목에 쓰는 화면 이름. null이면 사이트 이름만 쓴다(글 목록, 글 제목을 직접 쓰는 글 상세) */
  screenName: string | null;
}
