/**
 * "새로운 기능" 화면에 가장 최근에 올린 기능의 id. 상단 메뉴가 점을 띄울지 정할 때 읽는다(WhatsNewUtil).
 *
 * 글 목록(whats-new-entries.ts)과 파일을 나눈 이유는 첫 로딩이다 - 상단 메뉴는 모든 화면에 실리므로, 목록을 import하면 쌓인 글이
 * 모두 첫 로딩에 함께 실린다. 기능을 새로 올리면 여기도 고친다. 목록의 첫 기능과 다르면 whats-new-entries.test.ts가 실패한다.
 */
export const LATEST_WHATS_NEW_ID = 'mobile-folder-name-search';
