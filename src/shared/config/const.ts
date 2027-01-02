/**
 * 전역 상수
 */

export const STALE_TIME_ONE_DAY = 1000 * 60 * 60 * 24; // 24시간

// 조회 로딩 표시 전 대기(LOADING_INDICATOR_DELAY_MS)와 중복 클릭 가드(DOUBLE_CLICK_GUARD_MS)는 공용 UI 부품이 함께 써서
// 공용 UI 패키지(@baechan/ui/lib/config/timing)로 옮겼다(3a단계 PR 2).

// mutation(등록/수정) 진행 표시를 띄우기 전 기다리는 시간. 완료 토스트(성공/실패)보다
// 여유를 둔다 - 흔한 요청 속도(약 300~500ms)의 경계값이라 너무 짧으면 목록 도착 직후
// 잠깐 떴다 사라지는 게 부자연스러워 보였다. 조회 로딩과 값은 같지만 성격이 다른
// 별개 정책이라 상수를 분리해 둔다 - 한쪽만 조정할 수 있어야 한다.
/** mutation 진행 표시를 띄우기 전 기다리는 시간 */
export const MUTATION_PROGRESS_DELAY_MS = 500;

/** mutation 진행 표시가 한 번 보이면 최소한 유지하는 시간 — 깜빡임 방지 (mutation 전용) */
export const LOADING_INDICATOR_MIN_DURATION_MS = 400;

// 파괴적 조작(삭제 등)의 되돌리기 토스트 노출 시간. sonner 기본값(4초)은 무엇이
// 지워졌는지 읽고 판단해 클릭하기엔 짧다. NN/g가 확인 대화상자보다 되돌리기 제공을
// 우선하라고 권고한다(https://www.nngroup.com/articles/confirmation-dialog/,
// Jakob Nielsen, 2018-02-18, 2026-08-07 재검토: "do go to great lengths to provide
// undo, because some user errors will remain despite the even the best of
// confirmation dialogs.").
/** 파괴적 조작의 되돌리기 토스트 노출 시간 */
export const UNDO_TOAST_DURATION_MS = 8000;

/** 오류 번호가 붙은 토스트의 노출 시간 - 기본값(4초)은 번호를 옮겨 적거나 화면을 캡처하기에 짧다(2027-01-02 사용자 결정) */
export const ERROR_REFERENCE_TOAST_DURATION_MS = 8000;

// JS에서 Tailwind md 경계(--breakpoint-md: 48rem, tailwindcss/theme.css)를 판정할 때 쓴다. px(768px)로
// 적으면 안 된다 - 미디어 쿼리의 rem은 사용자가 브라우저에서 정한 기본 글꼴 크기를 따라서, 그 설정을
// 바꾼 사용자에게서 CSS 배치와 JS 판정이 갈린다(근거는 responsive-ux skill "브레이크포인트").
/** Tailwind max-md와 같은 조건 - 모바일 배치 */
export const MOBILE_MEDIA_QUERY = '(width < 48rem)';
/** Tailwind md와 같은 조건 - 데스크톱 배치 */
export const DESKTOP_MEDIA_QUERY = '(width >= 48rem)';
/** Tailwind lg와 같은 조건 - 사이드바를 펼친 채 두는 폭(그 아래 데스크톱 배치는 레일로 접는다) */
export const WIDE_MEDIA_QUERY = '(width >= 64rem)';
