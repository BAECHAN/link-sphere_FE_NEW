import dayjs from 'dayjs';
import {
  ApiError,
  ImageUploadError,
  NetworkError,
  SessionExpiredError,
  UserFacingError,
} from '@/shared/types/common.type';
import { TEXTS } from '@/shared/config/texts';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { DateUtil } from '@/shared/utils/date.util';

// 화면에 보여 줄 오류 번호의 길이 - 옮겨 적을 만큼 짧고, 로그에서 그 요청을 찾기에는 충분하다
const ERROR_REFERENCE_LENGTH = 8;

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;

// 응답이 오는 동안 흐른 시간만큼 "지금 + 남은 초"가 실제 풀리는 시각을 넘어간다 - 이만큼은 넘어가도 다음 분으로 올리지 않는다
const RETRY_TIME_TOLERANCE_MS = 5 * MS_PER_SECOND;

/**
 * 전역 에러 폴백(GlobalErrorFallback, RouteErrorBoundary, AsyncBoundary)이 공유하는
 * 에러 판별·메시지 결정 로직. 이미지 업로드 실패 안내(resolveImageUploadMessage)는 댓글 폼과
 * 프로필 수정이 함께 쓴다.
 *
 * 날것의 error.message는 절대 사용자에게 노출하지 않는다 - 브라우저의 영어 기술 문구나
 * 서버 내부 메시지가 그대로 보이게 된다. account.queries.ts / queryClient.ts와 동일한 규칙.
 */
export class ErrorUtil {
  /** 5xx 서버 에러 또는 네트워크 단절 여부를 판단 */
  static isServerError(error: unknown): boolean {
    if (error instanceof ApiError && error.status >= 500) {
      return true;
    }

    if (error instanceof NetworkError) {
      return true;
    }

    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      return true;
    }

    return false;
  }

  /** 요청을 보냈지만 응답을 못 받은 실패(연결 끊김·CloudFront 504) - 서버에서는 처리됐을 수 있다 */
  static isOutcomeUnknown(error: unknown): boolean {
    return error instanceof NetworkError || (error instanceof ApiError && error.status === 504);
  }

  /** 실패 문구를 고른다 - 응답을 못 받았으면 실패라고 단정하지 않는다 */
  static resolveFailureMessage(
    error: unknown,
    failedMessage: string,
    unknownMessage: string = TEXTS.messages.error.outcomeUnknown
  ): string {
    return ErrorUtil.isOutcomeUnknown(error) ? unknownMessage : failedMessage;
  }

  /**
   * 서버 오류의 안내 뒤에 오류 번호를 붙인다 - 그 번호로 운영 로그를 바로 찾는다(BE docs/DEPLOY.md "운영 로그 읽기").
   * 번호를 못 받았거나 서버 오류가 아니면 문구를 그대로 돌려준다. 504는 CloudFront가 기다림을 끊은 것이라 뺀다
   */
  static withErrorReference(message: string, error: unknown): string {
    if (
      !(error instanceof ApiError) ||
      !error.requestId ||
      error.status < 500 ||
      ErrorUtil.isOutcomeUnknown(error)
    ) {
      return message;
    }

    const reference = error.requestId.slice(0, ERROR_REFERENCE_LENGTH);

    return `${message} ${TEXTS.messages.error.reference(reference)}`;
  }

  /**
   * 요청 한도(429)의 안내를 고른다. 서버가 남은 시간을 주면 다시 할 수 있는 시각을, 안 주면(동시 실행 포화) "잠시 후"를
   * 알린다. 429가 아니면 null - 호출부가 자기 실패 문구를 쓴다
   */
  static resolveRateLimitMessage(error: unknown): string | null {
    if (!(error instanceof ApiError) || error.status !== 429) {
      return null;
    }

    const texts = TEXTS.messages.error;

    return error.retryAfterSeconds
      ? texts.rateLimitedUntil(ErrorUtil.formatRetryTime(error.retryAfterSeconds))
      : texts.rateLimited;
  }

  /**
   * 비밀번호가 틀린 실패의 안내를 고른다 - 잠기기 전에 알 수 있게 몇 번째인지 함께 알린다. 잠기지 않는 데모 계정은 BE가
   * 횟수를 주지 않는다. 로그인한 채 쓰는 화면(비밀번호 변경·탈퇴)은 signedIn을 넘긴다 - 로그인과 따로 센다
   */
  static resolvePasswordMismatchMessage(
    error: ApiError,
    { signedIn = false }: { signedIn?: boolean } = {}
  ): string {
    const texts = TEXTS.messages.error;
    const { failedAttempts, maxAttempts } = error.data;

    if (!failedAttempts || !maxAttempts) {
      return signedIn ? texts.currentPasswordMismatch : texts.loginFailedPasswordMismatch;
    }

    return signedIn
      ? texts.currentPasswordMismatchWithAttempts(failedAttempts, maxAttempts)
      : texts.loginFailedWithAttempts(failedAttempts, maxAttempts);
  }

  /**
   * 비밀번호 시도가 막힌 실패(로그인·비밀번호 변경·탈퇴의 429)의 안내를 고른다. 연속으로 틀려 잠겼으면 푸는 방법을,
   * 같은 네트워크에서 시도가 많아 막혔으면 다시 할 수 있는 시각을 알린다. 429가 아니면 null - 호출부가 자기 실패 문구를
   * 쓴다.
   * 로그인한 채 쓰는 화면(비밀번호 변경·탈퇴)은 signedIn을 넘긴다 - 비밀번호 찾기 링크가 로그인 화면에만 있다
   */
  static resolvePasswordLimitMessage(
    error: unknown,
    { signedIn = false }: { signedIn?: boolean } = {}
  ): string | null {
    if (!(error instanceof ApiError) || error.status !== 429) {
      return null;
    }

    const texts = TEXTS.messages.error;
    const { maxAttempts } = error.data;

    if (error.code === SERVER_ERROR_CODE.PASSWORD_LOCKED && maxAttempts) {
      return signedIn ? texts.currentPasswordLocked(maxAttempts) : texts.loginLocked(maxAttempts);
    }

    return error.retryAfterSeconds
      ? texts.passwordLimitedUntil(ErrorUtil.formatRetryTime(error.retryAfterSeconds))
      : texts.rateLimited;
  }

  /**
   * BE가 refresh를 401로 거절했는지(쿠키 없음·만료·폐기) - 로그인 만료로 보는 유일한 refresh 실패다. 네트워크·5xx·429는
   * 세션이 아니라 연결·서버 문제다(client.ts handleTokenExpired, 앱 시작 복원 useAuth restoreAuthWithResult)
   */
  static isRefreshRejected(error: unknown): boolean {
    return error instanceof ApiError && error.status === 401;
  }

  /** refresh를 BE가 "쿠키 주인이 다른 회원"이라며 거절했는지(409 SESSION_MISMATCH, client.ts·useAuthEpochSync) */
  static isSessionMismatch(error: unknown): boolean {
    return error instanceof ApiError && error.code === SERVER_ERROR_CODE.SESSION_MISMATCH;
  }

  /**
   * 로그인이 만료돼 처리하지 못하고 끝난 요청인지(client.ts) - 안내는 만료 정리가 맡으므로, 실패 토스트를 직접
   * 띄우는 곳은 이 경우 조용히 끝낸다
   */
  static isSessionExpired(error: unknown): boolean {
    return error instanceof SessionExpiredError;
  }

  /**
   * 이미지 업로드 단계 실패를 원인별 안내로 바꾼다. action은 그 폼의 제출 버튼 동작이다(댓글 등록은
   * register, 댓글 수정·프로필 사진은 save). 원인을 특정하지 못한 실패(failed)는 null - 호출부가
   * 자기 폼의 일반 실패 문구를 쓴다.
   */
  static resolveImageUploadMessage(
    error: ImageUploadError,
    action: 'register' | 'save'
  ): string | null {
    const texts = TEXTS.messages.error.uploadSubmit;
    const image = error.position ? texts.imageAt(error.position) : texts.image;

    if (error.reason === 'unsupportedType') {
      return texts.imageUnsupportedType(image);
    }

    if (error.reason === 'tooManyFrames') {
      return texts.imageTooManyFrames(image);
    }

    if (error.reason === 'tooLarge') {
      return texts[action].imageTooLarge(image);
    }

    const when = error.retryAfterSeconds
      ? texts.retryAfterTime(ErrorUtil.formatRetryTime(error.retryAfterSeconds))
      : texts.retrySoon;

    if (error.reason === 'limitPerMinute') {
      return texts[action].imageLimitPerMinute(when);
    }

    if (error.reason === 'limitPerHour') {
      return texts[action].imageLimitPerHour(when);
    }

    if (error.reason === 'busy') {
      return texts[action].imageServerBusy;
    }

    if (error.reason === 'checkDelayed') {
      return texts[action].imageCheckDelayed;
    }

    if (error.reason === 'storageUnavailable') {
      return texts[action].storageUnavailable;
    }

    if (error.reason === 'network') {
      return texts[action].network;
    }

    return null;
  }

  /**
   * 요청 한도(429)가 풀리는 시각을 "오후 4시"처럼 바꾼다. 안내는 막힌 순간의 글자 그대로 남아 있어서 남은 시간("약 23분
   * 뒤")은 곧 틀려지지만 시각은 계속 맞는다(사용자 결정 2026-12-20).
   * BE 한도는 모두 분 단위로 떨어지는 시각에 풀린다(RateLimitService.floorToWindow). 안내보다 일찍 누르면 또 막히므로
   * 올림한다. 밤 12시의 "오전 12시"는 낮과 헷갈려 "자정"으로 쓴다
   */
  static formatRetryTime(retryAfterSeconds: number): string {
    const retryAt = dayjs().valueOf() + retryAfterSeconds * MS_PER_SECOND;
    const unlockAt = Math.ceil((retryAt - RETRY_TIME_TOLERANCE_MS) / MS_PER_MINUTE) * MS_PER_MINUTE;

    return DateUtil.formatTime(unlockAt) === '00:00'
      ? TEXTS.messages.error.midnight
      : DateUtil.formatKoreanTime(unlockAt);
  }

  /**
   * 새 배포 후 구 청크 파일 fetch 실패 여부를 판단
   * (dynamic import 실패 = "Failed to fetch dynamically imported module: ...")
   */
  static isChunkLoadError(error: unknown): boolean {
    if (!(error instanceof Error)) {
      return false;
    }

    return (
      error.message.includes('Failed to fetch dynamically imported module') ||
      error.message.includes('Importing a module script failed') ||
      error.message.includes('error loading dynamically imported module')
    );
  }

  /**
   * 사용자에게 보여줄 메시지를 결정한다.
   * - ApiError: 서버 상세 메시지를 노출하지 않고 일반 메시지로 감싼다(보안·UX 정책)
   * - UserFacingError: 우리가 TEXTS로 작성한 사용자용 메시지이므로 그대로 노출
   * - 그 외: 예상치 못한 에러 - 날것의 message 대신 일반 안내 문구
   */
  static resolveMessage(error: unknown): string {
    if (error instanceof ApiError) {
      return TEXTS.messages.error.serverError;
    }

    if (error instanceof UserFacingError) {
      return error.message;
    }

    return TEXTS.errors.unexpected.description;
  }
}
