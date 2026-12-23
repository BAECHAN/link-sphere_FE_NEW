/**
 * localStorage / sessionStorage 키 상수
 *
 * 앱 접두사(`linksphere:`)를 붙여 next-themes·firebase 등 같은 origin에서
 * 라이브러리가 쓰는 키(`theme` 등)와 충돌하지 않게 한다.
 *
 * 스토리지 종류(local/session)는 키 이름에 넣지 않는다 — 호출부가 이미 알고
 * 사용하고, 나중에 키가 local↔session으로 옮겨가면 접두사가 거짓말이 된다.
 */
const STORAGE_PREFIX = 'linksphere';

const STORAGE_KEYS = {
  AUTH: {
    HAS_SESSION: `${STORAGE_PREFIX}:auth:has-session`,
    SAVED_EMAIL: `${STORAGE_PREFIX}:auth:saved-email`,
    LAST_AVATAR: `${STORAGE_PREFIX}:auth:last-avatar`,
    // 명시적 로그인·로그아웃마다 바뀌는 값 - 다른 탭·bfcache 복원 페이지가 인증 변화를 알아챈다(auth-epoch.util.ts)
    EPOCH: `${STORAGE_PREFIX}:auth:epoch`,
  },
  SEARCH: {
    RECENT: `${STORAGE_PREFIX}:search:recent`,
  },
  PREFERENCES: {
    HIDE_BOTS: `${STORAGE_PREFIX}:preferences:hide-bots`,
  },
  VERSION: {
    // 같은 값으로 두 번 리로드하지 않기 위한 루프 가드(예: CloudFront 엣지가 잠시 옛 index.html을 돌려줄 때)
    LAST_DETECTED: `${STORAGE_PREFIX}:version:last-detected`,
  },
  IDEMPOTENCY: {
    // 응답을 못 받은 등록 요청의 키 - 같은 내용을 다시 보낼 때 재사용한다(idempotency-key.util.ts)
    PENDING: `${STORAGE_PREFIX}:idempotency:pending`,
  },
  WHATS_NEW: {
    // "새로운 기능" 화면에서 마지막으로 본 기능의 id - 메뉴의 점을 정한다(whats-new.util.ts)
    LAST_SEEN: `${STORAGE_PREFIX}:whats-new:last-seen`,
  },
  THEME: `${STORAGE_PREFIX}:theme`,
} as const;

// 청크 리로드 재시도 플래그는 경로별로 1회만 허용하므로 pathname을 키에 포함
const chunkReloadKey = (pathname: string) => `${STORAGE_PREFIX}:chunk-reload:${pathname}`;

// 가상화 리스트의 스크롤 측정값 스냅샷은 리스트(listId)별·히스토리 엔트리(locationKey)별로
// 따로 저장해야 서로 다른 화면·왕복이 섞이지 않는다
const virtualListSnapshotKey = (listId: string, locationKey: string) =>
  `${STORAGE_PREFIX}:vlist:${listId}:${locationKey}`;

// 위 스냅샷들이 세션 내내 쌓이지 않도록 최근 N개만 남기기 위한 기록(삽입 순서) 키
const VIRTUAL_SNAPSHOT_INDEX_KEY = `${STORAGE_PREFIX}:vlist:__index__`;

export { STORAGE_KEYS, chunkReloadKey, virtualListSnapshotKey, VIRTUAL_SNAPSHOT_INDEX_KEY };
