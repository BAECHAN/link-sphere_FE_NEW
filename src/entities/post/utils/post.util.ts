import type { FormEvent } from 'react';
import { postUrlSchema } from '@/entities/post/model/post.schema';
import { ApiError } from '@/shared/types/common.type';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { ErrorUtil } from '@/shared/utils/error.util';
import { UrlUtil } from '@/shared/utils/url.util';

/** 등록·수정 중 어느 쪽에서 난 실패인지 - 같은 코드라도 뜻이 달라지는 경우가 있다(FORBIDDEN 등). */
export interface PostSubmitErrorContext {
  mode: 'create' | 'update';
  /** 등록 시 북마크 폴더를 골랐는지 - 골랐을 때의 FORBIDDEN은 "남의 폴더"다 */
  hasFolders: boolean;
}

/**
 * 실패를 어디에 보여줄지의 판정 결과.
 * - field: 사용자가 그 입력칸을 고치면 해결된다 → 입력칸 아래 에러(form.setError)
 * - form: 입력칸과 무관하다 → 버튼 위 안내(FormAlert). checkFeed면 "홈에서 확인하기" 링크를 붙인다
 *
 * 저장 중 떠난 뒤 실패를 알리는 토스트(useCreatePost·useUpdatePost)가 쓰는 표시 두 가지:
 * - retryable: false - 다시 수정해도 똑같이 실패한다(글 삭제됨·남의 글) → 폼으로 돌아가는 버튼을 달지 않는다
 * - unclassified: 아래 원인 중 어디에도 해당하지 않았다(504를 뺀 5xx·모르는 코드·예상 못 한 예외) → 토스트 제목과 겹치는
 *   "일시적인 문제로 ~하지 못했어요" 대신 할 일만 적는다
 */
export type PostSubmitErrorResolution =
  | { kind: 'field'; field: 'url' | 'folderIds'; message: string }
  | {
      kind: 'form';
      message: string;
      action?: 'checkFeed';
      retryable?: false;
      unclassified?: true;
    };

const URL_FIELD_MESSAGES: Partial<Record<string, string>> = {
  [SERVER_ERROR_CODE.URL_UNRESOLVABLE]: TEXTS.messages.error.postSubmit.urlUnresolvable,
  [SERVER_ERROR_CODE.URL_NOT_ALLOWED]: TEXTS.messages.error.postSubmit.urlNotAllowed,
  [SERVER_ERROR_CODE.INVALID_URL]: TEXTS.messages.error.postSubmit.urlInvalid,
  [SERVER_ERROR_CODE.INVALID_INPUT]: TEXTS.messages.error.postSubmit.urlInvalid,
  [SERVER_ERROR_CODE.DUPLICATE_POST]: TEXTS.messages.error.postSubmit.urlDuplicate,
};

// 화면 폭이 아니라 주 입력 장치로 정한다 - usePullToRefresh.ts와 같은 이유
const TOUCH_POINTER_QUERY = '(pointer: coarse)';

export class PostUtil {
  /**
   * 게시글 등록·수정 실패를 "고칠 수 있는 입력칸" 또는 "폼 전체 안내"로 분류한다. 서버 message는
   * 영어·내부 문구라 그대로 노출하지 않고 code·status로만 판정한다(error.util.ts와 같은 규칙).
   */
  static resolveSubmitError(
    error: unknown,
    context: PostSubmitErrorContext
  ): PostSubmitErrorResolution {
    const fallback =
      context.mode === 'create'
        ? TEXTS.messages.error.postSubmit.createFailed
        : TEXTS.messages.error.postSubmit.updateFailed;

    if (!(error instanceof ApiError)) {
      return ErrorUtil.isServerError(error)
        ? { kind: 'form', message: TEXTS.messages.error.postSubmit.network }
        : { kind: 'form', message: fallback, unclassified: true };
    }

    const urlMessage = URL_FIELD_MESSAGES[error.code];

    if (urlMessage) {
      return { kind: 'field', field: 'url', message: urlMessage };
    }

    const isFolderMissing =
      error.code === SERVER_ERROR_CODE.FOLDER_NOT_FOUND ||
      (context.mode === 'create' &&
        context.hasFolders &&
        error.code === SERVER_ERROR_CODE.FORBIDDEN);

    if (isFolderMissing) {
      return {
        kind: 'field',
        field: 'folderIds',
        message: TEXTS.messages.error.postSubmit.folderNotFound,
      };
    }

    // 북마크와 함께 등록하는데 회원당 북마크 저장 한도에 닿았다 - 글도 등록되지 않는다(BE BookmarkLimitExceededException)
    if (error.code === SERVER_ERROR_CODE.BOOKMARK_LIMIT_EXCEEDED) {
      return { kind: 'form', message: TEXTS.messages.error.bookmarkLimitExceeded };
    }

    if (error.status === 429) {
      return {
        kind: 'form',
        message: error.retryAfterSeconds
          ? TEXTS.messages.error.postSubmit.rateLimitedUntil(
              ErrorUtil.formatRetryTime(error.retryAfterSeconds)
            )
          : TEXTS.messages.error.postSubmit.rateLimited,
      };
    }

    // 504는 CloudFront가 기다림을 끊은 것이라 서버에서는 저장이 끝났을 수 있다 - 저장됐으면 다시 쓸 일이 없으니 피드부터
    // 확인하게 한다. 같은 내용을 다시 눌러도 같은 키라 글이 둘이 되지는 않는다(docs/FE-ARCHITECTURE.md §27).
    if (error.status === 504) {
      return {
        kind: 'form',
        message: TEXTS.messages.error.postSubmit.timeout,
        action: 'checkFeed',
      };
    }

    if (error.code === SERVER_ERROR_CODE.EMAIL_NOT_VERIFIED) {
      return { kind: 'form', message: TEXTS.messages.error.emailVerificationRequired };
    }

    if (error.code === SERVER_ERROR_CODE.EDGE_BLOCKED) {
      return { kind: 'form', message: TEXTS.messages.error.edgeBlocked };
    }

    if (
      error.code === SERVER_ERROR_CODE.NOT_LOGGED_IN ||
      error.code === SERVER_ERROR_CODE.INVALID_TOKEN
    ) {
      return { kind: 'form', message: TEXTS.messages.error.loginRequired };
    }

    if (context.mode === 'update' && error.code === SERVER_ERROR_CODE.POST_NOT_FOUND) {
      return {
        kind: 'form',
        message: TEXTS.messages.error.postSubmit.postDeleted,
        retryable: false,
      };
    }

    if (context.mode === 'update' && error.code === SERVER_ERROR_CODE.FORBIDDEN) {
      return { kind: 'form', message: TEXTS.messages.error.postSubmit.notOwner, retryable: false };
    }

    return {
      kind: 'form',
      message: ErrorUtil.withErrorReference(fallback, error),
      unclassified: true,
    };
  }

  /**
   * 터치 기기에서 등록할 수 있는 링크가 URL 칸에 한 번에 들어오면 포커스를 빼 화면 키보드를 닫는다 - 키보드에 가려진
   * 미리보기와 등록 버튼이 바로 보이게 한다. 타이핑 중이거나 고쳐야 하는 값이면 그대로 둔다(docs/POST.md "작성" 10번).
   */
  static closeKeyboardAfterLinkPaste(event: FormEvent<HTMLInputElement>): void {
    const input = event.currentTarget;
    const { inputType, data } = event.nativeEvent as InputEvent;
    // 키보드의 클립보드 추천은 붙여넣기 신호 없이 글자를 통째로 넣기도 한다 - 타이핑은 한 번에 '://'를 넣지 못한다
    const isInsertedAtOnce =
      inputType === 'insertFromPaste' ||
      (inputType === 'insertText' && Boolean(data?.includes('://')));

    if (!isInsertedAtOnce || !window.matchMedia(TOUCH_POINTER_QUERY).matches) {
      return;
    }

    // 공유 문구는 이 이벤트 뒤에 URL만 남는다(useSharedTextUrlSplit) - 남을 URL로 판정한다
    const url = UrlUtil.splitSharedText(input.value)?.url ?? input.value;

    if (!postUrlSchema.safeParse(url).success) {
      return;
    }

    // 폼이 이 입력을 다 처리한 뒤에 뺀다 - 바로 빼면 react-hook-form의 blur 처리가 change 처리보다 먼저 돈다
    queueMicrotask(() => input.blur());
  }
}
