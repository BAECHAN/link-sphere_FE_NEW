// 상단 "최근 저장한 폴더" 구획에 노출할 개수 — split menu 문헌 기준 고정 개수.
// 흔들리면(2→3→2) 아래 본 목록의 시작 위치도 흔들려 공간기억이 깨진다.
export const RECENT_BOOKMARK_FOLDER_COUNT = 3;

// 폴더 이름 검색칸을 보이는 최소 폴더 수 — 데스크톱 저장 모달 목록(최대 384px)에 한 번에 보이는 줄 수다. 이보다 적으면
// 스크롤 없이 다 보여 검색칸이 자리만 차지한다(2026-12-07 사용자 선택, docs/BOOKMARK.md §5 "폴더 이름 검색"). 데스크톱
// 사이드바와 모바일 폴더 목록도 같은 수를 쓴다.
export const FOLDER_NAME_SEARCH_MIN_COUNT = 9;

// 폴더 화면 제목(h1)의 id — 제목을 그리는 rename 슬라이스와, 목록이 비었을 때 초점을 제목으로 옮기는 toggle 슬라이스가
// 함께 쓴다(docs/BOOKMARK.md §5 "시트는 카드 밖 호스트가 그린다").
export const BOOKMARK_FOLDER_TITLE_ID = 'bookmark-folder-title';
