import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import {
  ApiError,
  ImageUploadError,
  NetworkError,
  UserFacingError,
  type ApiErrorResponse,
} from '@/shared/types/common.type';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { CommentUtil } from '@/entities/comment/utils/comment.util';
import {
  MAX_COMMENT_CONTENT_BYTES,
  MAX_COMMENT_CONTENT_HANGUL_CHARS,
} from '@/entities/comment/config/comment.const';
import type { Comment } from '@/entities/comment/model/comment.schema';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';

const MESSAGES = TEXTS.messages.error.commentSubmit;
const UPLOAD = TEXTS.messages.error.uploadSubmit;
const LINK_URL = 'https://example.com/article';

function linkComment(id: string, isPending: boolean, replies: Comment[] = []): Comment {
  return {
    ...mockComment,
    id,
    replies,
    linkMetadata: { url: LINK_URL, title: LINK_URL, description: null, ogImage: null, isPending },
  };
}

function apiError(overrides: Partial<ApiErrorResponse>): ApiError {
  return new ApiError({
    status: 400,
    code: 'X',
    message: 'internal english message',
    timestamp: '2026-10-05T00:00:00.000Z',
    ...overrides,
  });
}

function rateLimitError(retryAfterSeconds: number): ApiError {
  const error = apiError({ status: 429, code: 'RATE_LIMIT_EXCEEDED' });

  error.retryAfterSeconds = retryAfterSeconds;

  return error;
}

describe('CommentUtil.resolveSubmitError', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T15:37:00+09:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    [new ImageUploadError('unsupportedType'), UPLOAD.imageUnsupportedType('이 이미지는')],
    [new ImageUploadError('tooLarge'), UPLOAD.register.imageTooLarge('이 이미지는')],
    [
      new ImageUploadError('limitPerHour', 1380),
      UPLOAD.register.imageLimitPerHour('오후 4시 이후에'),
    ],
    [new ImageUploadError('busy'), UPLOAD.register.imageServerBusy],
    [new ImageUploadError('storageUnavailable'), UPLOAD.register.storageUnavailable],
    [new ImageUploadError('network'), UPLOAD.register.network],
    [new ImageUploadError('failed'), MESSAGES.createFailed],
  ])('업로드 단계 실패(%s)는 원인별로 안내한다', (error, message) => {
    expect(CommentUtil.resolveSubmitError(error, 'create')).toBe(message);
  });

  it('수정 폼은 업로드 단계 실패 안내를 "저장" 문구로 끝맺는다', () => {
    expect(CommentUtil.resolveSubmitError(new ImageUploadError('tooLarge'), 'update')).toBe(
      UPLOAD.save.imageTooLarge('이 이미지는')
    );
  });

  it('우리가 직접 던진 안내(UserFacingError)는 문구를 그대로 쓴다', () => {
    expect(CommentUtil.resolveSubmitError(new UserFacingError('이미지 용량 안내'), 'create')).toBe(
      '이미지 용량 안내'
    );
  });

  it('등록 요청이 응답 없이 끝나면(504·연결 끊김) 등록 여부부터 확인하게 한다', () => {
    expect(CommentUtil.resolveSubmitError(apiError({ status: 504 }), 'create')).toBe(
      MESSAGES.outcomeUnknown
    );
    expect(CommentUtil.resolveSubmitError(new NetworkError(), 'reply')).toBe(
      MESSAGES.outcomeUnknown
    );
  });

  it('수정 요청은 응답 없이 끝나도 다시 보내면 되므로 일반 안내를 쓴다', () => {
    expect(CommentUtil.resolveSubmitError(new NetworkError(), 'update')).toBe(UPLOAD.save.network);
    expect(CommentUtil.resolveSubmitError(apiError({ status: 504 }), 'update')).toBe(
      MESSAGES.updateFailed
    );
  });

  it('같은 내용을 방금 등록했으면(DUPLICATE_COMMENT) 등록·답글 모두 같은 안내를 한다', () => {
    const error = apiError({ status: 409, code: SERVER_ERROR_CODE.DUPLICATE_COMMENT });

    expect(CommentUtil.resolveSubmitError(error, 'create')).toBe(MESSAGES.duplicate);
    expect(CommentUtil.resolveSubmitError(error, 'reply')).toBe(MESSAGES.duplicate);
  });

  it('글의 댓글이 가득 찼으면(COMMENT_LIMIT_EXCEEDED) 등록·답글과 수정의 안내가 다르다', () => {
    const error = apiError({ status: 409, code: SERVER_ERROR_CODE.COMMENT_LIMIT_EXCEEDED });

    expect(CommentUtil.resolveSubmitError(error, 'create')).toBe(
      '이 글에는 댓글을 더 달 수 없어요.'
    );
    expect(CommentUtil.resolveSubmitError(error, 'reply')).toBe(
      '이 글에는 댓글을 더 달 수 없어요.'
    );
    expect(CommentUtil.resolveSubmitError(error, 'update')).toBe(
      '이 글의 댓글이 가득 차서 더 길게 고칠 수 없어요.'
    );
  });

  it('글이 삭제됐으면(POST_NOT_FOUND) 댓글을 달 수 없다고 안내한다', () => {
    expect(
      CommentUtil.resolveSubmitError(
        apiError({ status: 404, code: SERVER_ERROR_CODE.POST_NOT_FOUND }),
        'create'
      )
    ).toBe(MESSAGES.postDeleted);
  });

  it.each([SERVER_ERROR_CODE.POST_HIDDEN, SERVER_ERROR_CODE.POST_HIDDEN_FOR_RIGHTS])(
    '글이 숨겨졌으면(%s) 등록·답글 모두 댓글을 달 수 없다고 안내한다',
    (code) => {
      const error = apiError({ status: 404, code });

      expect(CommentUtil.resolveSubmitError(error, 'create')).toBe(MESSAGES.postHidden);
      expect(CommentUtil.resolveSubmitError(error, 'reply')).toBe(MESSAGES.postHidden);
    }
  );

  it('COMMENT_NOT_FOUND는 답글이면 부모 댓글, 수정이면 그 댓글이 삭제된 것이다', () => {
    const error = apiError({ status: 404, code: SERVER_ERROR_CODE.COMMENT_NOT_FOUND });

    expect(CommentUtil.resolveSubmitError(error, 'reply')).toBe(MESSAGES.parentDeleted);
    expect(CommentUtil.resolveSubmitError(error, 'update')).toBe(MESSAGES.commentDeleted);
  });

  it('삭제된 댓글을 수정하면(COMMENT_DELETED) 수정할 수 없다고 안내한다', () => {
    expect(
      CommentUtil.resolveSubmitError(
        apiError({ status: 409, code: SERVER_ERROR_CODE.COMMENT_DELETED }),
        'update'
      )
    ).toBe(MESSAGES.commentDeleted);
  });

  it.each([
    [
      apiError({ status: 403, code: SERVER_ERROR_CODE.EMAIL_NOT_VERIFIED }),
      TEXTS.messages.error.emailVerificationRequired,
    ],
    [
      apiError({ status: 403, code: SERVER_ERROR_CODE.EDGE_BLOCKED }),
      TEXTS.messages.error.edgeBlocked,
    ],
    [
      apiError({ status: 401, code: SERVER_ERROR_CODE.NOT_LOGGED_IN }),
      TEXTS.messages.error.loginRequired,
    ],
    [apiError({ status: 429 }), TEXTS.messages.error.rateLimited],
  ])('기존 전역 안내와 같은 원인(%s)은 같은 문구를 쓴다', (error, message) => {
    expect(CommentUtil.resolveSubmitError(error, 'create')).toBe(message);
  });

  it.each(['create', 'reply', 'update'] as const)(
    '횟수 한도에 걸리면(%s, 429 + Retry-After) 다시 할 수 있는 시각을 안내한다',
    (mode) => {
      expect(CommentUtil.resolveSubmitError(rateLimitError(60), mode)).toBe(
        '요청이 많아 잠시 막혔어요. 오후 3시 38분 이후에 다시 시도해주세요.'
      );
      expect(CommentUtil.resolveSubmitError(rateLimitError(1380), mode)).toBe(
        '요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.'
      );
    }
  );

  it('그 외 실패는 서버 message를 노출하지 않고 일반 안내를 쓴다', () => {
    const error = apiError({ status: 500, code: SERVER_ERROR_CODE.INTERNAL_SERVER_ERROR });

    expect(CommentUtil.resolveSubmitError(error, 'create')).toBe(MESSAGES.createFailed);
    expect(CommentUtil.resolveSubmitError(error, 'update')).toBe(MESSAGES.updateFailed);
    expect(CommentUtil.resolveSubmitError(new Error('x is not a function'), 'create')).toBe(
      MESSAGES.createFailed
    );
  });
});

describe('CommentUtil.toLeftFormFailureDescription', () => {
  it('원인을 가려내지 못한 실패는 제목과 겹치는 문구 대신 할 일만 남긴다', () => {
    const retryLater = TEXTS.messages.error.leftPageFailure.retryLater;

    expect(CommentUtil.toLeftFormFailureDescription(MESSAGES.createFailed, 'create')).toBe(
      retryLater
    );
    expect(CommentUtil.toLeftFormFailureDescription(MESSAGES.createFailed, 'reply')).toBe(
      retryLater
    );
    expect(CommentUtil.toLeftFormFailureDescription(MESSAGES.updateFailed, 'update')).toBe(
      retryLater
    );
  });

  it('원인을 아는 실패는 머물렀을 때와 같은 문구를 쓴다', () => {
    expect(CommentUtil.toLeftFormFailureDescription(MESSAGES.outcomeUnknown, 'create')).toBe(
      MESSAGES.outcomeUnknown
    );
    expect(CommentUtil.toLeftFormFailureDescription(MESSAGES.commentDeleted, 'update')).toBe(
      MESSAGES.commentDeleted
    );
  });
});

describe('CommentUtil.isOutcomeUnknown', () => {
  it('연결 끊김과 504만 결과를 모르는 실패로 본다', () => {
    expect(CommentUtil.isOutcomeUnknown(new NetworkError())).toBe(true);
    expect(CommentUtil.isOutcomeUnknown(apiError({ status: 504 }))).toBe(true);
    expect(CommentUtil.isOutcomeUnknown(apiError({ status: 500 }))).toBe(false);
    expect(CommentUtil.isOutcomeUnknown(new ImageUploadError('network'))).toBe(false);
  });
});

describe('CommentUtil.hasPendingLinkPreview', () => {
  it('크롤링 중인 링크 카드가 있으면 true다', () => {
    expect(CommentUtil.hasPendingLinkPreview([mockComment, linkComment('c-1', true)])).toBe(true);
  });

  it('답글의 링크 카드가 크롤링 중이어도 true다', () => {
    const parent: Comment = { ...mockComment, replies: [linkComment('reply-1', true)] };

    expect(CommentUtil.hasPendingLinkPreview([parent])).toBe(true);
  });

  it('크롤링이 끝난 카드와 링크 없는 댓글뿐이면 false다', () => {
    const comments = [
      mockComment,
      linkComment('c-1', false, [linkComment('reply-1', false)]),
      { ...mockComment, id: 'c-2', linkMetadata: null },
    ];

    expect(CommentUtil.hasPendingLinkPreview(comments)).toBe(false);
    expect(CommentUtil.hasPendingLinkPreview([])).toBe(false);
  });

  // 표시는 BE가 배포된 뒤의 응답에만 있다 - 그 전에 받아 둔 캐시에는 필드가 없다
  it('표시가 없는 옛 응답의 카드는 크롤링 중으로 보지 않는다', () => {
    const legacy = {
      ...mockComment,
      linkMetadata: { url: LINK_URL, title: LINK_URL, description: null, ogImage: null },
    } as unknown as Comment;

    expect(CommentUtil.hasPendingLinkPreview([legacy])).toBe(false);
  });
});

describe('CommentUtil.hasOptimisticComment', () => {
  const temp: Comment = { ...mockComment, id: 'temp-1f0c' };

  it('임시 댓글이 있으면 true다', () => {
    expect(CommentUtil.hasOptimisticComment([temp, mockComment])).toBe(true);
  });

  // 답글 등록의 임시 댓글은 부모의 replies에 들어간다
  it('임시 댓글이 답글 안에 있어도 true다', () => {
    expect(CommentUtil.hasOptimisticComment([{ ...mockComment, replies: [temp] }])).toBe(true);
  });

  it('서버가 돌려준 댓글뿐이면 false다', () => {
    const comments = [{ ...mockComment, replies: [{ ...mockComment, id: 'reply-1' }] }];

    expect(CommentUtil.hasOptimisticComment(comments)).toBe(false);
    expect(CommentUtil.hasOptimisticComment([])).toBe(false);
  });
});

describe('CommentUtil.countHangulEquivalentChars', () => {
  it.each([
    ['', 0],
    ['가', 1],
    ['abc', 1],
    ['abcd', 2],
    ['가a', 2],
    ['😀', 2],
  ])('%j → %i자(UTF-8 바이트 ÷ 3 올림)', (content, expected) => {
    expect(CommentUtil.countHangulEquivalentChars(content)).toBe(expected);
  });

  it.each([
    [MAX_COMMENT_CONTENT_BYTES - 1, MAX_COMMENT_CONTENT_HANGUL_CHARS],
    [MAX_COMMENT_CONTENT_BYTES, MAX_COMMENT_CONTENT_HANGUL_CHARS],
    [MAX_COMMENT_CONTENT_BYTES + 1, MAX_COMMENT_CONTENT_HANGUL_CHARS + 1],
  ])('%i바이트 → %i자', (bytes, expected) => {
    expect(CommentUtil.countHangulEquivalentChars('a'.repeat(bytes))).toBe(expected);
  });

  // 바이트 상한이 3의 배수가 아니게 바뀌면 글자 수는 상한 안인데 제출이 막히는 구간이 생긴다
  it.each([
    MAX_COMMENT_CONTENT_BYTES - 1,
    MAX_COMMENT_CONTENT_BYTES,
    MAX_COMMENT_CONTENT_BYTES + 1,
  ])('%i바이트에서 글자 수 초과 여부가 바이트 상한 초과 여부와 같다', (bytes) => {
    const count = CommentUtil.countHangulEquivalentChars('a'.repeat(bytes));

    expect(count > MAX_COMMENT_CONTENT_HANGUL_CHARS).toBe(bytes > MAX_COMMENT_CONTENT_BYTES);
  });
});
