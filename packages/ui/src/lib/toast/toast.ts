import { createElement } from 'react';
import { toast as sonnerToast, type Action, type ExternalToast } from 'sonner';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { splitSentences } from '@baechan/ui/lib/text/sentence';
import { createToastActionPair } from '@baechan/ui/lib/toast/toast-actions';
import {
  INLINE_ACTION_CLASS_NAMES,
  resolveActionLayout,
  STACKED_ACTION_CLASS_NAMES,
} from '@baechan/ui/lib/toast/toast-layout';

/**
 * 토스트 위치 정책 — 카테고리별로 위치를 다르게 둔다.
 * - 성공/액션 확인: 방금 한 행동의 결과이므로 손가락(모바일)·시선(데스크탑)에 가까운 하단.
 * - 진행 중(loading): 곧 성공/실패 토스트로 교대될 결과 계열이라 성공과 같은 하단.
 * - 오류/경고/시스템 알림: 주의를 끌어야 하므로 상단.
 */
const SUCCESS_POSITION = 'bottom-center' as const;
const ALERT_POSITION = 'top-center' as const;

type ToastPosition = typeof SUCCESS_POSITION | typeof ALERT_POSITION;
type ToastMessage = Parameters<typeof sonnerToast>[0];

/**
 * 호출부가 넘길 수 있는 옵션 - 모양을 바꾸는 옵션(배치 클래스·닫기 X 유무)은 뺐다. 버튼(action)이 달린 토스트의
 * 배치는 래퍼가 정해, 스토리북에 없는 모양이 호출부에서 만들어지지 않는다(docs/FE-ARCHITECTURE.md §14 "버튼 배치").
 */
export type ToastOptions = Omit<
  ExternalToast,
  'classNames' | 'className' | 'style' | 'closeButton' | 'unstyled'
> & {
  /**
   * `shared/lib/toast/` 안의 토스트 전용 - 래퍼가 정한 배치 클래스 위에 합친다. 밖에서 쓰면 ESLint
   * `custom-import/no-toast-unsafe-class-names`가 막는다(이름은 React Spectrum `UNSAFE_className`을 따랐다).
   */
  UNSAFE_classNames?: ExternalToast['classNames'];
  /**
   * `action` 오른쪽에 나란히 놓을 두 번째 버튼. `action`이 글과 할 일(`{ label, onClick }`)일 때만 그린다. 자리는 버튼이
   * 하나일 때와 같은 규칙으로 정한다.
   */
  secondaryAction?: Action;
};

function isAction(action: ExternalToast['action']): action is Action {
  return typeof action === 'object' && action !== null && 'label' in action;
}

let pairCount = 0;

// 버튼이 둘인 토스트는 누른 뒤 래퍼가 직접 닫아야 해서, 띄우기 전에 id를 알아야 한다. sonner가 스스로 매기는 id는 숫자라
// 글자를 붙여 겹치지 않게 한다
function nextPairId() {
  pairCount += 1;

  return `toast-pair-${pairCount}`;
}

// 호출자가 명시한 옵션(예: PostDetailPage의 dedup id)이 항상 정책 기본값을 이긴다.
const at = (
  position: ToastPosition,
  message: ToastMessage,
  options?: ToastOptions
): ExternalToast => {
  // 타입은 객체 리터럴만 막는다 - 변수·스프레드로 넘어온 모양 옵션은 여기서 버린다
  const {
    UNSAFE_classNames,
    secondaryAction,
    classNames: _classNames,
    className: _className,
    style: _style,
    closeButton: _closeButton,
    unstyled: _unstyled,
    ...rest
  } = (options ?? {}) as ToastOptions & ExternalToast;
  const layout = resolveActionLayout(message, rest);
  const classNames = {
    ...(layout === 'stacked' && STACKED_ACTION_CLASS_NAMES),
    ...(layout === 'inline' && INLINE_ACTION_CLASS_NAMES),
    ...UNSAFE_classNames,
  };

  const base = {
    position,
    ...rest,
    ...(layout === 'inline' && { closeButton: false }),
    ...(Object.keys(classNames).length > 0 && { classNames }),
  };

  if (!secondaryAction || !isAction(rest.action)) {
    return base;
  }

  const id = rest.id ?? nextPairId();

  return {
    ...base,
    id,
    action: createToastActionPair({
      actions: [rest.action, secondaryAction],
      toastId: id,
      className: classNames.actionButton,
    }),
  };
};

// 토스트 폭(sonner 기본 356px)에 한 줄 30자 남짓이라 두 문장 문구는 뒷문장 중간에서 줄이 넘어간다.
// 두 문장 이상이면 문장 조각으로 그려, 한 줄에 다 안 들어갈 때만 문장 앞에서 줄이 바뀌게 한다. 한 문장은 나눌 것이
// 없어 문자열 그대로 넘긴다. 문장 끝 판정은 lib/text/sentence.ts 한 곳에 있다.
const wrapSentences = (message: ToastMessage): ToastMessage =>
  typeof message === 'string' && splitSentences(message).length > 1
    ? createElement(SentenceText, null, message)
    : message;

// 배치는 원래 문구로 정한다(toast-layout.ts가 문장 수를 센다)
const build = (
  position: ToastPosition,
  message: ToastMessage,
  options?: ToastOptions
): [ToastMessage, ExternalToast] => [wrapSentences(message), at(position, message, options)];

/**
 * sonner `toast`의 래퍼 — 카테고리별 위치를 주입하고, 두 문장 이상인 문자열 메시지는 넘칠 때만 문장 앞에서 줄이 바뀌게
 * 그리고, 버튼(action)이 달리면 배치를 정한다(toast-layout.ts).
 * 호출부는 `sonner` 대신 이 모듈을 import한다 (ESLint custom-import/no-sonner-toast-direct-import로 강제).
 */
export const toast = Object.assign(
  (message: ToastMessage, options?: ToastOptions) =>
    sonnerToast(...build(ALERT_POSITION, message, options)),
  {
    success: (message: ToastMessage, options?: ToastOptions) =>
      sonnerToast.success(...build(SUCCESS_POSITION, message, options)),
    loading: (message: ToastMessage, options?: ToastOptions) =>
      sonnerToast.loading(...build(SUCCESS_POSITION, message, options)),
    error: (message: ToastMessage, options?: ToastOptions) =>
      sonnerToast.error(...build(ALERT_POSITION, message, options)),
    warning: (message: ToastMessage, options?: ToastOptions) =>
      sonnerToast.warning(...build(ALERT_POSITION, message, options)),
    info: (message: ToastMessage, options?: ToastOptions) =>
      sonnerToast.info(...build(ALERT_POSITION, message, options)),
    dismiss: sonnerToast.dismiss,
  }
);
