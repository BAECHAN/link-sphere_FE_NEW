import { ROUTES_PATHS } from '@/shared/config/route-paths';

export interface WhatsNewFeature {
  /** 어디까지 봤는지 기억하는 이름. 한 번 올린 뒤에는 바꾸지 않는다 */
  id: string;
  title: string;
  body: string;
  /** 그 기능을 써 볼 수 있는 화면. 갈 곳이 마땅치 않으면 넣지 않는다 */
  link?: { to: string; label: string };
}

export interface WhatsNewDay {
  /** 병합한 날(YYYY-MM-DD). 병합하면 바로 배포된다 */
  date: string;
  features: WhatsNewFeature[];
  /** 사용자가 겪었을 문제만 한 줄씩. id가 없어 이것만 올린 날에는 메뉴에 점이 뜨지 않는다 */
  fixes: string[];
}

/**
 * "새로운 기능" 화면의 글. 최신순이고, 무엇을 올릴지는 사용자에게 확인받는다(changelog-release skill "새로운 기능 화면").
 * 화면 청크에만 실리도록 WhatsNewPage만 import한다. 기능을 더하면 whats-new.ts의 LATEST_WHATS_NEW_ID도 고친다.
 */
export const WHATS_NEW_DAYS: WhatsNewDay[] = [
  {
    date: '2027-01-02',
    features: [
      {
        id: 'shortcut-dialog',
        title: '단축키를 한눈에 볼 수 있어요',
        body: "⌘/(Windows는 Ctrl+/)를 누르거나 메뉴에서 '키보드 단축키'를 누르면 목록이 떠요.",
      },
      {
        id: 'post-registered-date',
        title: '글을 올린 날짜를 볼 수 있어요',
        body: '글을 열면 조회수 옆에 올린 날짜가 보여요.',
      },
      {
        id: 'search-shortcut',
        title: '검색 단축키가 바뀌었어요',
        body: '⌘K(Windows는 Ctrl+K)를 누르면 어디서든 검색창으로 가요. 이제 / 키로는 열리지 않아요.',
      },
      {
        id: 'menu-shortcuts',
        title: '키보드로 메뉴를 바로 열 수 있어요',
        body: '⌘(Windows는 Ctrl)를 잠깐 누르고 있으면 메뉴 옆에 단축키가 보여요.',
      },
    ],
    fixes: [],
  },
  {
    date: '2026-12-31',
    features: [
      {
        id: 'bookmark-row-list',
        title: '북마크를 한눈에 훑어볼 수 있어요',
        body: '저장한 글이 한 줄씩 보여요. 그림을 누르면 원래 사이트가 열리고, 공유는 ⋮에 있어요.',
        link: { to: ROUTES_PATHS.BOOKMARK, label: '북마크 보기' },
      },
      {
        id: 'logout-all-devices',
        title: '모든 기기에서 한 번에 로그아웃할 수 있어요',
        body: '계정 설정에서 "모든 기기에서 로그아웃"을 눌러보세요. 이제 자주 쓰는 기기에서는 로그인이 최대 30일까지 유지돼요.',
        link: { to: ROUTES_PATHS.MY_ACCOUNT, label: '계정 설정 보기' },
      },
      {
        id: 'content-report',
        title: '글과 댓글을 신고할 수 있어요',
        body: '글이나 댓글의 ⋮에서 "신고하기"를 눌러보세요. 운영자가 확인하고 결과를 알림함으로 알려 드려요.',
      },
      {
        id: 'guidelines',
        title: '운영 원칙을 만들었어요',
        body: '어떤 글과 댓글을 숨기는지, 숨겨졌을 때 어떻게 하는지 적었어요.',
        link: { to: ROUTES_PATHS.GUIDELINES, label: '운영 원칙 보기' },
      },
    ],
    fixes: ['폰에서 북마크 폴더 창을 다시 열면 알림이 폴더를 가리던 문제'],
  },
  {
    date: '2026-12-29',
    features: [
      {
        id: 'mobile-folder-name-search',
        title: '폰 북마크 화면에서도 폴더 이름을 검색할 수 있어요',
        body: '폴더가 9개 이상이면 북마크 제목 옆에 검색칸이 생겨요.',
        link: { to: ROUTES_PATHS.BOOKMARK, label: '북마크 보기' },
      },
    ],
    fixes: [],
  },
  {
    date: '2026-12-23',
    features: [
      {
        id: 'post-memo',
        title: '글에 나만 보는 메모를 붙일 수 있어요',
        body: '글 카드의 ⋮에서 "메모 추가"를 눌러보세요. 북마크한 뒤 뜨는 안내에서도 적을 수 있어요.',
      },
    ],
    fixes: [],
  },
  {
    date: '2026-12-22',
    features: [
      {
        id: 'author-posts',
        title: '작성자 이름을 누르면 그 사람 글만 모아 봐요',
        body: '글 카드의 작성자 이름을 눌러보세요.',
        link: { to: ROUTES_PATHS.POST.ROOT, label: '홈에서 써 보기' },
      },
    ],
    fixes: [],
  },
  {
    date: '2026-12-21',
    features: [
      {
        id: 'notification-inbox',
        title: '놓친 댓글 알림을 다시 볼 수 있어요',
        body: '위쪽 종을 누르면 90일 안에 온 댓글과 답글 알림이 모여 있어요.',
        link: { to: ROUTES_PATHS.NOTIFICATIONS, label: '알림 보기' },
      },
      {
        id: 'new-comments-button',
        title: '보던 글에 새 댓글이 달리면 버튼으로 알려요',
        body: '알림을 켜 두면 댓글 목록 위에 "새 댓글 보기" 버튼이 떠요.',
      },
    ],
    fixes: ['알림을 눌러도 새 댓글로 가지 않던 문제'],
  },
  {
    date: '2026-12-19',
    features: [
      {
        id: 'recent-search-filter',
        title: '검색어를 치는 동안 최근 검색어를 골라 보여줘요',
        body: 'PC에서 위쪽 검색창에 글자를 치면 그 글자가 든 최근 검색어만 남아요.',
      },
    ],
    fixes: [
      '폴더가 많으면 새로 만든 폴더가 화면에 안 보이던 문제',
      '댓글 이미지를 확대한 뒤 한 손가락으로 옮길 수 없던 문제',
    ],
  },
  {
    date: '2026-12-08',
    features: [
      {
        id: 'folder-name-search',
        title: '폴더 이름으로 검색할 수 있어요',
        body: '폴더가 9개 이상이면 북마크 저장 창에 검색칸이 생겨요.',
        link: { to: ROUTES_PATHS.BOOKMARK, label: '북마크 보기' },
      },
      {
        id: 'folder-submit-link',
        title: '보던 폴더에 바로 링크를 넣을 수 있어요',
        body: '북마크 화면 위의 링크 공유(폰에서는 +)를 누르면 그 폴더가 골라져 있어요.',
        link: { to: ROUTES_PATHS.BOOKMARK, label: '북마크 보기' },
      },
    ],
    fixes: [],
  },
  {
    date: '2026-11-27',
    features: [
      {
        id: 'shared-text-url-split',
        title: '주소 앞에 글자가 붙어도 링크만 골라 넣어요',
        body: '네이버 지도에서 복사한 문구를 그대로 붙여 넣으면 링크와 제목으로 나눠요.',
        link: { to: ROUTES_PATHS.POST.SUBMIT, label: '링크 공유하기' },
      },
    ],
    fixes: [],
  },
];
