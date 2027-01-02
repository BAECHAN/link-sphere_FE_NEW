import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorUtil } from '@/shared/utils/error.util';
import {
  ApiError,
  ImageUploadError,
  NetworkError,
  UserFacingError,
} from '@/shared/types/common.type';
import { TEXTS } from '@/shared/config/texts';

function makeApiError(status: number): ApiError {
  return new ApiError({ status, code: 'ERR', message: '서버 상세 메시지', timestamp: '' });
}

describe('ErrorUtil.formatRetryTime', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  // BE는 한도를 시각 칸으로 나눠 세고(1시간 = 매시 정각, 15분 = 0·15·30·45분, 1분 = 매분 0초) 남은 초를 내림해 준다.
  // 응답이 오가는 동안 시간이 흘러도 칸이 바뀌는 시각을 그대로 안내해야 한다
  it.each([
    ['정각에 풀림', '2026-12-20T15:37:00+09:00', 1380, '오후 4시'],
    ['남은 초가 내림된 응답', '2026-12-20T15:37:00.100+09:00', 1379, '오후 4시'],
    ['1초 남음', '2026-12-20T15:59:59.500+09:00', 1, '오후 4시'],
    ['풀린 뒤에 늦게 온 응답', '2026-12-20T16:00:03+09:00', 1, '오후 4시'],
    ['15분 한도', '2026-12-20T15:20:00.400+09:00', 600, '오후 3시 30분'],
    ['1분 한도', '2026-12-20T15:41:22.300+09:00', 38, '오후 3시 42분'],
    ['오전', '2026-12-20T08:50:00+09:00', 600, '오전 9시'],
    ['낮 12시', '2026-12-20T11:50:00+09:00', 600, '오후 12시'],
    ['밤 12시', '2026-12-20T23:37:00+09:00', 1380, '자정'],
    ['밤 12시를 막 넘김', '2026-12-20T23:59:30+09:00', 90, '오전 12시 1분'],
  ])('%s: %s에 %s초 남았으면 "%s"', (_name, now, seconds, time) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));

    expect(ErrorUtil.formatRetryTime(seconds)).toBe(time);
  });
});

describe('ErrorUtil.isOutcomeUnknown', () => {
  it('연결이 끊겼거나 CloudFront가 기다림을 끊으면(504) 결과를 모른다', () => {
    expect(ErrorUtil.isOutcomeUnknown(new NetworkError())).toBe(true);
    expect(ErrorUtil.isOutcomeUnknown(makeApiError(504))).toBe(true);
  });

  it('서버가 답한 실패는 결과를 안다', () => {
    expect(ErrorUtil.isOutcomeUnknown(makeApiError(500))).toBe(false);
    expect(ErrorUtil.isOutcomeUnknown(makeApiError(404))).toBe(false);
    expect(ErrorUtil.isOutcomeUnknown(new TypeError('boom'))).toBe(false);
  });
});

describe('ErrorUtil.resolveFailureMessage', () => {
  it('응답을 못 받았으면 실패라고 단정하지 않고 공용 문구를 쓴다', () => {
    expect(ErrorUtil.resolveFailureMessage(new NetworkError(), 'failed')).toBe(
      TEXTS.messages.error.outcomeUnknown
    );
    expect(ErrorUtil.resolveFailureMessage(makeApiError(504), 'failed')).toBe(
      TEXTS.messages.error.outcomeUnknown
    );
  });

  it('응답을 못 받았을 때의 문구를 정하면 그 문구를 쓴다', () => {
    expect(ErrorUtil.resolveFailureMessage(new NetworkError(), 'failed', 'unknown')).toBe(
      'unknown'
    );
  });

  it('서버가 실패라고 답했으면 실패 문구를 쓴다', () => {
    expect(ErrorUtil.resolveFailureMessage(makeApiError(500), 'failed', 'unknown')).toBe('failed');
    expect(ErrorUtil.resolveFailureMessage(new TypeError('boom'), 'failed')).toBe('failed');
  });
});

describe('ErrorUtil.withErrorReference', () => {
  const REQUEST_ID = '163ba7af-b9da-48bb-9e14-1d7f289b4c9f';

  function makeErrorWithRequestId(status: number): ApiError {
    const error = makeApiError(status);

    error.requestId = REQUEST_ID;

    return error;
  }

  it('서버 오류면 요청 번호의 앞 8자리를 문구 뒤에 붙인다', () => {
    expect(ErrorUtil.withErrorReference('실패했어요.', makeErrorWithRequestId(500))).toBe(
      '실패했어요. 오류 번호: 163ba7af'
    );
    expect(ErrorUtil.withErrorReference('실패했어요.', makeErrorWithRequestId(503))).toBe(
      '실패했어요. 오류 번호: 163ba7af'
    );
  });

  it('요청 번호를 못 받았으면 문구를 그대로 둔다', () => {
    expect(ErrorUtil.withErrorReference('실패했어요.', makeApiError(500))).toBe('실패했어요.');
  });

  // 504는 처리됐는지 모르는 실패고, 4xx는 이유가 이미 분명해 로그를 찾을 일이 없다
  it.each([504, 429, 404, 403, 401])('%i에는 번호를 붙이지 않는다', (status) => {
    expect(ErrorUtil.withErrorReference('실패했어요.', makeErrorWithRequestId(status))).toBe(
      '실패했어요.'
    );
  });

  it('서버가 답한 오류가 아니면 붙이지 않는다', () => {
    expect(ErrorUtil.withErrorReference('실패했어요.', new NetworkError())).toBe('실패했어요.');
    expect(ErrorUtil.withErrorReference('실패했어요.', new Error('boom'))).toBe('실패했어요.');
  });
});

// 승인된 문구(docs/plans/2026-12-17-password-lockout-domestic.md)를 글자 그대로 본다
describe('ErrorUtil.resolvePasswordMismatchMessage', () => {
  function makeMismatchError(attempts: { failedAttempts?: number; maxAttempts?: number }) {
    return new ApiError({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'internal english message',
      timestamp: '',
      ...attempts,
    });
  }

  it('로그인은 첫 번째 실패부터 몇 번째인지 알린다', () => {
    expect(
      ErrorUtil.resolvePasswordMismatchMessage(
        makeMismatchError({ failedAttempts: 1, maxAttempts: 5 })
      )
    ).toBe('아이디 또는 비밀번호가 일치하지 않아요. 5회 실패 시 로그인이 잠겨요. (1/5)');
  });

  it('로그인한 채 쓰는 화면은 무엇이 잠기는지 다르게 알린다', () => {
    expect(
      ErrorUtil.resolvePasswordMismatchMessage(
        makeMismatchError({ failedAttempts: 2, maxAttempts: 5 }),
        { signedIn: true }
      )
    ).toBe('현재 비밀번호가 일치하지 않아요. 5회 실패 시 비밀번호 변경과 탈퇴가 잠겨요. (2/5)');
  });

  it('횟수가 없으면(데모 계정) 틀렸다는 것만 알린다', () => {
    const error = makeMismatchError({});

    expect(ErrorUtil.resolvePasswordMismatchMessage(error)).toBe(
      '아이디 또는 비밀번호가 일치하지 않아요.'
    );
    expect(ErrorUtil.resolvePasswordMismatchMessage(error, { signedIn: true })).toBe(
      '현재 비밀번호가 일치하지 않아요.'
    );
  });
});

describe('ErrorUtil.resolvePasswordLimitMessage', () => {
  function makeLimitError(retryAfterSeconds?: number): ApiError {
    const error = makeApiError(429);

    error.retryAfterSeconds = retryAfterSeconds;

    return error;
  }

  function makeLockedError(): ApiError {
    return new ApiError({
      status: 429,
      code: 'PASSWORD_LOCKED',
      message: 'internal english message',
      timestamp: '',
      failedAttempts: 5,
      maxAttempts: 5,
    });
  }

  it('잠겼으면 푸는 방법을 알린다', () => {
    expect(ErrorUtil.resolvePasswordLimitMessage(makeLockedError())).toBe(
      '비밀번호를 5회 틀려 로그인이 잠겼어요. 비밀번호 찾기로 새로 정하면 바로 풀려요.'
    );
  });

  it('로그인한 채 쓰는 화면에서 잠겼으면 로그아웃이 먼저라고 알린다', () => {
    expect(ErrorUtil.resolvePasswordLimitMessage(makeLockedError(), { signedIn: true })).toBe(
      '비밀번호를 5회 틀려 잠겼어요. 로그아웃한 뒤 비밀번호 찾기로 새로 정하면 바로 풀려요.'
    );
  });

  // 잠금이 아닌 429 - 같은 네트워크에서 로그인 시도가 많아 막힌 경우(BE IP 한도)
  it('막혔으면 다시 할 수 있는 시각을 알린다', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T15:35:00+09:00'));

    expect(ErrorUtil.resolvePasswordLimitMessage(makeLimitError(600))).toBe(
      '비밀번호 시도가 많아 잠시 막혔어요. 오후 3시 45분 이후에 다시 시도해주세요.'
    );

    vi.useRealTimers();
  });

  it('남은 시간을 모르면 공용 요청 한도 문구를 쓴다', () => {
    expect(ErrorUtil.resolvePasswordLimitMessage(makeLimitError())).toBe(
      TEXTS.messages.error.rateLimited
    );
  });

  it('요청 한도(429)가 아니면 null - 호출부가 자기 실패 문구를 고른다', () => {
    expect(ErrorUtil.resolvePasswordLimitMessage(makeApiError(500))).toBeNull();
    expect(ErrorUtil.resolvePasswordLimitMessage(new NetworkError())).toBeNull();
  });
});

describe('ErrorUtil.resolveRateLimitMessage', () => {
  it('서버가 남은 시간을 주면 다시 할 수 있는 시각을 알린다', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T15:37:00+09:00'));

    const error = makeApiError(429);

    error.retryAfterSeconds = 1380;

    expect(ErrorUtil.resolveRateLimitMessage(error)).toBe(
      '요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.'
    );

    vi.useRealTimers();
  });

  it('남은 시간을 모르면(서버가 바쁨) "잠시 후"로 안내한다', () => {
    expect(ErrorUtil.resolveRateLimitMessage(makeApiError(429))).toBe(
      '요청이 많아요. 잠시 후 다시 시도해주세요.'
    );
  });

  it('요청 한도(429)가 아니면 null - 호출부가 자기 실패 문구를 고른다', () => {
    expect(ErrorUtil.resolveRateLimitMessage(makeApiError(500))).toBeNull();
    expect(ErrorUtil.resolveRateLimitMessage(new NetworkError())).toBeNull();
  });
});

describe('ErrorUtil.isServerError', () => {
  it('500대 ApiError는 true다', () => {
    expect(ErrorUtil.isServerError(makeApiError(500))).toBe(true);
  });

  it('4xx ApiError는 false다', () => {
    expect(ErrorUtil.isServerError(makeApiError(404))).toBe(false);
  });

  it('네트워크 단절(TypeError: Failed to fetch)은 true다', () => {
    expect(ErrorUtil.isServerError(new TypeError('Failed to fetch'))).toBe(true);
  });

  it('fetch 단계에서 응답을 못 받은 NetworkError는 브라우저 문구와 무관하게 true다', () => {
    expect(ErrorUtil.isServerError(new NetworkError())).toBe(true);
  });

  it('그 외 일반 Error는 false다', () => {
    expect(ErrorUtil.isServerError(new Error('무언가 실패'))).toBe(false);
  });
});

describe('ErrorUtil.isRefreshRejected', () => {
  it('401 ApiError(refresh 거절 - 쿠키 없음·만료·폐기)는 true다', () => {
    expect(ErrorUtil.isRefreshRejected(makeApiError(401))).toBe(true);
  });

  it('5xx·429 ApiError와 NetworkError는 false다 - 세션이 아니라 연결·서버 문제다', () => {
    expect(ErrorUtil.isRefreshRejected(makeApiError(500))).toBe(false);
    expect(ErrorUtil.isRefreshRejected(makeApiError(429))).toBe(false);
    expect(ErrorUtil.isRefreshRejected(new NetworkError())).toBe(false);
  });
});

describe('ErrorUtil.resolveImageUploadMessage', () => {
  const texts = TEXTS.messages.error.uploadSubmit;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T15:37:22+09:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('제출 동작(register·save)에 맞춘 문구를 고른다', () => {
    const error = new ImageUploadError('storageUnavailable');

    expect(ErrorUtil.resolveImageUploadMessage(error, 'register')).toBe(
      texts.register.storageUnavailable
    );
    expect(ErrorUtil.resolveImageUploadMessage(error, 'save')).toBe(texts.save.storageUnavailable);
  });

  // 승인된 문구(docs/plans/2026-12-15-image-upload-main.md "안내 문구", 시각은
  // docs/plans/2026-12-20-retry-time-as-clock-time.md)를 글자 그대로 본다
  it.each([
    [
      new ImageUploadError('limitPerMinute', 38),
      '이미지를 한꺼번에 많이 올려 잠시 멈췄어요. 1분에 10장까지 올릴 수 있어요. 오후 3시 38분 이후에 다시 등록해주세요.',
    ],
    [
      new ImageUploadError('limitPerHour', 1358),
      '이미지는 한 시간에 30장까지 올릴 수 있어요. 오후 4시 이후에 다시 등록해주세요.',
    ],
    [
      new ImageUploadError('busy'),
      '지금 요청이 많아 이미지를 올리지 못했어요. 잠시 후 다시 등록해주세요.',
    ],
    [
      new ImageUploadError('unsupportedType'),
      '이 이미지는 올릴 수 없는 파일이에요. JPG·PNG·GIF·WEBP·AVIF만 올릴 수 있어요.',
    ],
    [
      new ImageUploadError('tooManyFrames'),
      '이 이미지는 장면이 너무 많아요. 1,000장면까지 올릴 수 있어요.',
    ],
    [
      new ImageUploadError('tooLarge'),
      '이 이미지는 크기가 너무 커요. 크기를 줄이거나 빼고 다시 등록해주세요.',
    ],
    [
      new ImageUploadError('checkDelayed'),
      '이미지 확인이 늦어지고 있어요. 잠시 후 다시 등록해주세요.',
    ],
  ])('$reason은 정한 문구로 안내하고, 저장하는 폼에서는 "저장"으로 끝맺는다', (error, message) => {
    expect(ErrorUtil.resolveImageUploadMessage(error, 'register')).toBe(message);
    expect(ErrorUtil.resolveImageUploadMessage(error, 'save')).toBe(
      message.replace('다시 등록', '다시 저장')
    );
  });

  it('순번이 있으면 몇 번째 이미지인지 알린다', () => {
    const error = new ImageUploadError('unsupportedType');

    error.position = 2;

    expect(ErrorUtil.resolveImageUploadMessage(error, 'register')).toBe(
      '2번째 이미지는 올릴 수 없는 파일이에요. JPG·PNG·GIF·WEBP·AVIF만 올릴 수 있어요.'
    );
  });

  it('남은 시간을 모르면 시각 대신 "잠시 후"로 안내한다', () => {
    const error = new ImageUploadError('limitPerMinute');

    expect(ErrorUtil.resolveImageUploadMessage(error, 'register')).toBe(
      texts.register.imageLimitPerMinute('잠시 후')
    );
  });

  it('원인을 특정하지 못한 실패는 null - 호출부가 일반 문구를 고른다', () => {
    expect(ErrorUtil.resolveImageUploadMessage(new ImageUploadError('failed'), 'register')).toBe(
      null
    );
  });
});

describe('ErrorUtil.isChunkLoadError', () => {
  it.each([
    'Failed to fetch dynamically imported module: https://example.com/chunk.js',
    'Importing a module script failed',
    'error loading dynamically imported module',
  ])('"%s" 메시지는 true다', (message) => {
    expect(ErrorUtil.isChunkLoadError(new Error(message))).toBe(true);
  });

  it('관련 없는 Error 메시지는 false다', () => {
    expect(ErrorUtil.isChunkLoadError(new Error('네트워크 오류'))).toBe(false);
  });

  it('Error가 아닌 값은 false다', () => {
    expect(ErrorUtil.isChunkLoadError('문자열 에러')).toBe(false);
  });
});

describe('ErrorUtil.resolveMessage', () => {
  it('ApiError는 서버 상세 메시지를 노출하지 않고 일반 메시지로 감싼다', () => {
    expect(ErrorUtil.resolveMessage(makeApiError(500))).toBe(TEXTS.messages.error.serverError);
  });

  it('UserFacingError는 원문 메시지를 그대로 노출한다', () => {
    const error = new UserFacingError('이미지 용량이 너무 커요.');

    expect(ErrorUtil.resolveMessage(error)).toBe('이미지 용량이 너무 커요.');
  });

  it('그 외 예상치 못한 에러는 일반 안내 문구로 감싼다', () => {
    expect(ErrorUtil.resolveMessage(new Error('TypeError: x is not a function'))).toBe(
      TEXTS.errors.unexpected.description
    );
  });
});
