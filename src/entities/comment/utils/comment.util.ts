import { TextUtil } from '@/shared/utils/text.util';
import {
  ESTIMATED_IMAGE_URL_BYTES,
  HANGUL_UTF8_BYTES,
} from '@/entities/comment/config/comment.const';
import type { Comment } from '@/entities/comment/model/comment.schema';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import {
  ApiError,
  ImageUploadError,
  type ImageUploadFailureReason,
  NetworkError,
  UserFacingError,
} from '@/shared/types/common.type';
import { ErrorUtil } from '@/shared/utils/error.util';

/** 어느 폼에서 난 실패인지 - 같은 코드라도 뜻이 달라진다(COMMENT_NOT_FOUND는 답글이면 부모, 수정이면 자기 자신) */
export type CommentSubmitMode = 'create' | 'reply' | 'update';

export class CommentUtil {
  /**
   * 본 요청(등록·수정)을 보냈지만 응답을 못 받은 실패 - 연결 끊김이나 CloudFront 504라 서버에는
   * 저장됐을 수 있다. 업로드 단계의 네트워크 실패는 ImageUploadError로 따로 오므로 여기 걸리지 않는다.
   */
  static isOutcomeUnknown(error: unknown): boolean {
    return ErrorUtil.isOutcomeUnknown(error);
  }

  /** 같은 내용을 방금 등록했다는 거절(409) - 다른 탭·기기에서 쓴 댓글이면 목록에 아직 없어 다시 불러온다 */
  static isDuplicate(error: unknown): boolean {
    return error instanceof ApiError && error.code === SERVER_ERROR_CODE.DUPLICATE_COMMENT;
  }

  /**
   * 목록(답글 포함)에 크롤링이 아직 안 끝난 링크 카드가 있는가. 표시가 true일 때만 센다 - BE가 표시를 싣기 전에 받아 둔
   * 캐시에는 필드가 없다.
   */
  static hasPendingLinkPreview(comments: Comment[]): boolean {
    return comments.some(
      (comment) =>
        comment.linkMetadata?.isPending === true ||
        CommentUtil.hasPendingLinkPreview(comment.replies)
    );
  }

  /** 목록(답글 포함)에 있는 댓글의 id */
  static collectIds(comments: Comment[]): string[] {
    return comments.flatMap((comment) => [comment.id, ...CommentUtil.collectIds(comment.replies)]);
  }

  /** 목록(답글 포함)에 서버 응답을 기다리는 임시 댓글(comment.queries.ts의 buildOptimisticComment)이 있는가 */
  static hasOptimisticComment(comments: Comment[]): boolean {
    return comments.some(
      (comment) =>
        comment.id.startsWith('temp-') || CommentUtil.hasOptimisticComment(comment.replies)
    );
  }

  /**
   * 댓글·답글 등록과 댓글 수정 실패를 원인별 안내 문구로 바꾼다(PostUtil.resolveSubmitError와 같은
   * 형태). 서버 message는 노출하지 않고 에러 타입·code·status로만 판정한다.
   */
  static resolveSubmitError(error: unknown, mode: CommentSubmitMode): string {
    const isUpdate = mode === 'update';
    const fallback = isUpdate
      ? TEXTS.messages.error.commentSubmit.updateFailed
      : TEXTS.messages.error.commentSubmit.createFailed;

    // 첨부 처리 중 우리가 직접 던진 안내(용량 초과 등) - 이미 TEXTS로 쓴 문구다
    if (error instanceof UserFacingError) {
      return error.message;
    }

    if (error instanceof ImageUploadError) {
      return ErrorUtil.resolveImageUploadMessage(error, isUpdate ? 'save' : 'register') ?? fallback;
    }

    // 등록은 저장됐을 수 있어 다시 받은 목록에서 결과부터 확인하게 한다(같은 내용을 다시 눌러도 같은 키라 둘이 되지는 않는다,
    // docs/FE-ARCHITECTURE.md §27). 수정은 다시 보내도 같은 내용으로 덮어쓸 뿐이라 일반 안내로 충분하다.
    if (CommentUtil.isOutcomeUnknown(error)) {
      if (!isUpdate) {
        return TEXTS.messages.error.commentSubmit.outcomeUnknown;
      }

      return error instanceof NetworkError
        ? TEXTS.messages.error.uploadSubmit.save.network
        : fallback;
    }

    if (!(error instanceof ApiError)) {
      return fallback;
    }

    if (CommentUtil.isDuplicate(error)) {
      return TEXTS.messages.error.commentSubmit.duplicate;
    }

    if (error.code === SERVER_ERROR_CODE.COMMENT_LIMIT_EXCEEDED) {
      return isUpdate
        ? TEXTS.messages.error.commentSubmit.postFullOnUpdate
        : TEXTS.messages.error.commentSubmit.postFull;
    }

    // 회원별 댓글 한도는 BE가 남은 시간(Retry-After)을 싣는다. 없으면 Lambda 동시 실행 포화 등이다 - 업로드 한도(429)는
    // 위에서 ImageUploadError로 따로 안내한다
    if (error.status === 429) {
      return error.retryAfterSeconds
        ? TEXTS.messages.error.commentSubmit.rateLimitedUntil(
            ErrorUtil.formatRetryTime(error.retryAfterSeconds)
          )
        : TEXTS.messages.error.rateLimited;
    }

    if (error.code === SERVER_ERROR_CODE.EMAIL_NOT_VERIFIED) {
      return TEXTS.messages.error.emailVerificationRequired;
    }

    if (error.code === SERVER_ERROR_CODE.EDGE_BLOCKED) {
      return TEXTS.messages.error.edgeBlocked;
    }

    if (
      error.code === SERVER_ERROR_CODE.NOT_LOGGED_IN ||
      error.code === SERVER_ERROR_CODE.INVALID_TOKEN
    ) {
      return TEXTS.messages.error.loginRequired;
    }

    if (error.code === SERVER_ERROR_CODE.ACCESS_DENIED) {
      return TEXTS.messages.error.accessDenied;
    }

    if (!isUpdate && error.code === SERVER_ERROR_CODE.POST_NOT_FOUND) {
      return TEXTS.messages.error.commentSubmit.postDeleted;
    }

    if (
      !isUpdate &&
      (error.code === SERVER_ERROR_CODE.POST_HIDDEN ||
        error.code === SERVER_ERROR_CODE.POST_HIDDEN_FOR_RIGHTS)
    ) {
      return TEXTS.messages.error.commentSubmit.postHidden;
    }

    if (mode === 'reply' && error.code === SERVER_ERROR_CODE.COMMENT_NOT_FOUND) {
      return TEXTS.messages.error.commentSubmit.parentDeleted;
    }

    if (
      isUpdate &&
      (error.code === SERVER_ERROR_CODE.COMMENT_NOT_FOUND ||
        error.code === SERVER_ERROR_CODE.COMMENT_DELETED)
    ) {
      return TEXTS.messages.error.commentSubmit.commentDeleted;
    }

    return fallback;
  }

  /**
   * 미리 올린 첨부가 거절됐을 때 등록 버튼 위에 남길 안내. 순번은 등록하다 거절됐을 때(comment.api.ts
   * uploadCommentImages)와 같은 규칙으로 센다. 없으면 null
   */
  static resolveRejectedImageMessage(
    rejected: { index: number; reason: ImageUploadFailureReason } | null,
    { count, existingCount = 0 }: { count: number; existingCount?: number },
    mode: CommentSubmitMode
  ): string | null {
    if (!rejected) {
      return null;
    }

    const error = new ImageUploadError(rejected.reason);

    error.position = existingCount + count > 1 ? existingCount + rejected.index + 1 : undefined;

    return CommentUtil.resolveSubmitError(error, mode);
  }

  /**
   * 폼을 떠난 뒤(나가기·폼 닫기) 실패를 알리는 토스트(showNoticeToast)의 설명. 제목이 이미
   * "댓글을 등록하지 못했어요"라서 원인을 가려내지 못한 실패의 "일시적인 문제로 등록하지 못했어요"는 겹친다 -
   * 그때만 할 일을 남긴다(게시글 PostUtil의 unclassified와 같은 처리, docs/UNSAVED-CHANGES-GUARD.md §5).
   */
  static toLeftFormFailureDescription(message: string, mode: CommentSubmitMode): string {
    const fallback =
      mode === 'update'
        ? TEXTS.messages.error.commentSubmit.updateFailed
        : TEXTS.messages.error.commentSubmit.createFailed;

    return message === fallback ? TEXTS.messages.error.leftPageFailure.retryLater : message;
  }

  /**
   * 댓글 등록/수정 요청이 실제로 전송할 JSON 바디와 같은 모양을 만들어 그 UTF-8 바이트를
   * 잰다. content만 보는 MAX_COMMENT_CONTENT_BYTES 체크와 달리, 줄바꿈 등 JSON 이스케이프
   * 오버헤드와 이미지 URL 기여분까지 포함한 실제 전송량에 가깝다 - 이걸 손으로 계산(개행 개수
   * 세기, 배열 문법 바이트 계산)하는 대신 진짜 JSON.stringify 결과를 재는 쪽이 정확하고 유지보수하기 쉽다.
   *
   * pendingImageCount(File[], 아직 업로드 전)는 실제 URL을 알 수 없으므로
   * ESTIMATED_IMAGE_URL_BYTES 길이의 자리표시자 문자열로 대신한다.
   */
  static estimateCommentPayloadBytes(
    content: string,
    existingImageUrls: string[],
    pendingImageCount: number
  ): number {
    const placeholders = Array.from({ length: pendingImageCount }, () =>
      'x'.repeat(ESTIMATED_IMAGE_URL_BYTES)
    );
    const images = [...existingImageUrls, ...placeholders];

    return TextUtil.getUtf8ByteLength(JSON.stringify({ content, images }));
  }

  /**
   * 입력칸 글자 수로 보여줄 "한글 기준" 글자 수 - UTF-8 바이트 ÷ 3을 올림한다. 상한이 바이트라 실제 글자 수로
   * 세면 영어(1바이트)·이모지(4바이트)에서 숫자와 막히는 시점이 어긋난다. 이렇게 세면 한글은 1자에 1씩, 영어는
   * 3자에 1씩 오르고, MAX_COMMENT_CONTENT_HANGUL_CHARS를 넘는 순간이 바이트 상한을 넘는 순간과 같다.
   */
  static countHangulEquivalentChars(content: string): number {
    return Math.ceil(TextUtil.getUtf8ByteLength(content) / HANGUL_UTF8_BYTES);
  }
}
