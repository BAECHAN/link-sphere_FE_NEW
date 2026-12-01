/**
 * 공용 UI 부품과 그 보조 훅이 함께 쓰는 시간 상수. 앱 전역 상수(src/shared/config/const.ts)에서 옮겼다(3a단계 PR 2).
 */

// 조회 로딩(스피너·스켈레톤)을 띄우기 전 기다리는 시간 — 이보다 빨리 끝나면 표시하지 않는다.
// NN/g 응답시간 3한계(https://www.nngroup.com/articles/response-times-3-important-limits/)의
// "0.1~1.0초 지연에는 보통 특별한 피드백이 불필요하다"는 구간 안쪽 값이다.
/** 조회 로딩 인디케이터를 띄우기 전 기다리는 시간 */
export const LOADING_INDICATOR_DELAY_MS = 500;

// "무의식적인 중복 클릭/탭"과 "의식적으로 다시 누른 것"을 가르는 값. Windows 더블클릭 속도
// 기본값(500ms)과 사람의 단순 시각 반응시간(평균 200~273ms) 사이에서 400ms로 재조정했다
// (2026-09-21, docs/DECISIONS.md). useClickGuard(같은 핸들러의 재호출 가드)와
// useOpenClickGuard(모달 등이 열린 직후 클릭 가드)가 함께 쓴다 — 두 가드가 서로 다른
// 값으로 어긋나지 않도록 SSOT로 둔다.
/** 무의식적 중복 클릭/탭으로 보고 무시하는 시간 */
export const DOUBLE_CLICK_GUARD_MS = 400;
