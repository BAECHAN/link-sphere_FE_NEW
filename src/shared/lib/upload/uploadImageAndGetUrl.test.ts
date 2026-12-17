import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { uploadApi } from '@/shared/api/upload.api';
import { resizeImageFile } from '@/shared/lib/image/resizeImage';
import {
  discardUploadedImages,
  forgetUploadedImages,
  getImageUploadState,
  startImageUpload,
  subscribeImageUploadStates,
  uploadImageAndGetUrl,
} from '@/shared/lib/upload/uploadImageAndGetUrl';
import { TEXTS } from '@/shared/config/texts';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import {
  ApiError,
  ImageUploadError,
  NetworkError,
  SessionChangedError,
  SessionExpiredError,
  type ApiErrorResponse,
} from '@/shared/types/common.type';
import { useAuthStore } from '@/shared/store/auth.store';
import { AuthEpochUtil } from '@/shared/utils/auth-epoch.util';

vi.mock('@/shared/api/upload.api', () => ({
  uploadApi: {
    createImageUpload: vi.fn(),
    putImage: vi.fn(),
    completeImageUpload: vi.fn(),
    deleteImageUpload: vi.fn(),
  },
}));

vi.mock('@/shared/lib/image/resizeImage', () => ({ resizeImageFile: vi.fn() }));

function apiError(overrides: Partial<ApiErrorResponse>, retryAfterSeconds?: number): ApiError {
  const error = new ApiError({
    status: 400,
    code: 'X',
    message: 'x',
    timestamp: '2026-10-05T00:00:00.000Z',
    ...overrides,
  });

  error.retryAfterSeconds = retryAfterSeconds;

  return error;
}

const upload = { uploadId: 'id-1', uploadUrl: 'https://quarantine/upload' };
const ready = { status: 'READY', publicUrl: 'https://site/uploads/id-1.webp' };
const processing = { status: 'PROCESSING' };

// 올린 파일을 기억하므로 테스트마다 새 File을 쓴다
const pngFile = () => new File(['x'], 'photo.png', { type: 'image/png' });

/** 시계를 끝까지 돌리며 결과를 받는다 */
async function settle(promise: Promise<string>): Promise<unknown> {
  const settled = promise.catch((e: unknown) => e);

  await vi.runAllTimersAsync();

  return await settled;
}

describe('uploadImageAndGetUrl', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetAllMocks();
    vi.mocked(resizeImageFile).mockImplementation((file) => Promise.resolve(file));
    vi.mocked(uploadApi.createImageUpload).mockResolvedValue(upload);
    vi.mocked(uploadApi.putImage).mockResolvedValue(undefined);
    vi.mocked(uploadApi.completeImageUpload).mockResolvedValue(ready);
    vi.mocked(uploadApi.deleteImageUpload).mockResolvedValue(undefined);
    useAuthStore.getState().setAuth('token');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('받은 주소로 올리고 검사가 끝난 이미지의 주소를 돌려준다', async () => {
    vi.mocked(uploadApi.completeImageUpload)
      .mockResolvedValueOnce(processing)
      .mockResolvedValueOnce(ready);
    const file = pngFile();

    expect(await settle(uploadImageAndGetUrl(file))).toBe(ready.publicUrl);
    expect(uploadApi.putImage).toHaveBeenCalledWith(upload.uploadUrl, file);
    expect(uploadApi.completeImageUpload).toHaveBeenCalledTimes(2);
  });

  it('허용 목록 밖 형식이면 업로드를 시작하지 않고 형식 안내 에러를 던진다', async () => {
    const error = await settle(
      uploadImageAndGetUrl(new File(['x'], 'scan.bmp', { type: 'image/bmp' }))
    );

    expect(error).toHaveProperty('message', TEXTS.validation.imageFileOnly);
    expect(uploadApi.createImageUpload).not.toHaveBeenCalled();
  });

  it('줄이기는 동시에 두 장까지만 하고, 한 장이 실패해도 나머지는 이어서 한다', async () => {
    let active = 0;
    let maxActive = 0;

    vi.mocked(resizeImageFile).mockImplementation(async (file) => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise((resolve) => setTimeout(resolve, 10));
      active -= 1;

      if (file.name === 'broken.png') {
        throw new Error('broken');
      }

      return file;
    });
    const files = [new File(['x'], 'broken.png', { type: 'image/png' }), pngFile(), pngFile()];

    files.push(pngFile(), pngFile());

    const results = Promise.allSettled(files.map((file) => uploadImageAndGetUrl(file)));

    await vi.runAllTimersAsync();

    expect(maxActive).toBe(2);
    expect((await results).map(({ status }) => status)).toEqual([
      'rejected',
      'fulfilled',
      'fulfilled',
      'fulfilled',
      'fulfilled',
    ]);
  });

  describe('이미 올린 파일', () => {
    it('통과한 파일은 다시 올리지 않고, 실패한 파일은 다시 올린다', async () => {
      const passed = pngFile();
      const failed = pngFile();

      await settle(uploadImageAndGetUrl(passed));
      vi.mocked(uploadApi.completeImageUpload).mockRejectedValueOnce(
        apiError({ code: SERVER_ERROR_CODE.INVALID_IMAGE })
      );
      await settle(uploadImageAndGetUrl(failed));
      vi.mocked(uploadApi.createImageUpload).mockClear();

      expect(await settle(uploadImageAndGetUrl(passed))).toBe(ready.publicUrl);
      expect(uploadApi.createImageUpload).not.toHaveBeenCalled();

      await settle(uploadImageAndGetUrl(failed));
      expect(uploadApi.createImageUpload).toHaveBeenCalledTimes(1);
    });

    it('잊으라고 한 파일은 통과했어도 다시 올린다', async () => {
      const file = pngFile();

      await settle(uploadImageAndGetUrl(file));

      forgetUploadedImages([file]);
      await settle(uploadImageAndGetUrl(file));

      expect(uploadApi.createImageUpload).toHaveBeenCalledTimes(2);
    });

    // BE는 올린 지 24시간이 지나도록 아무도 쓰지 않은 이미지를 지운다
    it('올린 지 오래된 파일은 서버가 지웠을 수 있어 다시 올린다', async () => {
      const file = pngFile();

      await settle(uploadImageAndGetUrl(file));
      vi.advanceTimersByTime(24 * 60 * 60 * 1000);

      await settle(uploadImageAndGetUrl(file));

      expect(uploadApi.createImageUpload).toHaveBeenCalledTimes(2);
    });
  });

  describe('검사 결과 기다리기', () => {
    it('60초가 지나도 끝나지 않으면 확인이 늦어진다고 알린다', async () => {
      vi.mocked(uploadApi.completeImageUpload).mockResolvedValue(processing);
      const startedAt = performance.now();

      expect(await settle(uploadImageAndGetUrl(pngFile()))).toMatchObject({
        reason: 'checkDelayed',
      });
      expect(performance.now() - startedAt).toBeGreaterThanOrEqual(60_000);
      expect(performance.now() - startedAt).toBeLessThan(63_000);
    });

    it.each([
      ['연결 끊김', new NetworkError()],
      ['5xx', apiError({ status: 503 })],
      ['서버가 바쁨', apiError({ status: 429 })],
    ])('확인 요청이 %s으로 두 번 실패해도 이어서 확인한다', async (_label, cause) => {
      vi.mocked(uploadApi.completeImageUpload)
        .mockRejectedValueOnce(cause)
        .mockRejectedValueOnce(cause)
        .mockResolvedValueOnce(ready);

      expect(await settle(uploadImageAndGetUrl(pngFile()))).toBe(ready.publicUrl);
    });

    it('확인 요청이 세 번 잇따라 실패하면 그만둔다', async () => {
      vi.mocked(uploadApi.completeImageUpload).mockRejectedValue(new NetworkError());

      expect(await settle(uploadImageAndGetUrl(pngFile()))).toMatchObject({ reason: 'network' });
      expect(uploadApi.completeImageUpload).toHaveBeenCalledTimes(3);
    });

    it.each([
      [SERVER_ERROR_CODE.INVALID_IMAGE, 'unsupportedType'],
      [SERVER_ERROR_CODE.IMAGE_TOO_MANY_FRAMES, 'tooManyFrames'],
      [SERVER_ERROR_CODE.IMAGE_TOO_LARGE, 'tooLarge'],
      [SERVER_ERROR_CODE.IMAGE_TOO_COMPLEX, 'tooLarge'],
    ])('거절(%s)은 한 번에 끝내고 이유를 %s로 바꾼다', async (code, reason) => {
      vi.mocked(uploadApi.completeImageUpload).mockRejectedValue(apiError({ code }));

      expect(await settle(uploadImageAndGetUrl(pngFile()))).toMatchObject({ reason });
      expect(uploadApi.completeImageUpload).toHaveBeenCalledTimes(1);
    });
  });

  describe('업로드 단계 실패를 ImageUploadError로 모은다', () => {
    it.each([
      [SERVER_ERROR_CODE.UPLOAD_LIMIT_PER_MINUTE, 'limitPerMinute'],
      [SERVER_ERROR_CODE.UPLOAD_LIMIT_PER_HOUR, 'limitPerHour'],
    ])('업로드 한도(%s)는 Retry-After와 함께 %s로 바꾼다', async (code, reason) => {
      vi.mocked(uploadApi.createImageUpload).mockRejectedValue(apiError({ status: 429, code }, 38));

      expect(await settle(uploadImageAndGetUrl(pngFile()))).toMatchObject({
        reason,
        retryAfterSeconds: 38,
      });
    });

    it.each([
      ['한도 코드가 아닌 429', apiError({ status: 429 }), 'busy'],
      ['5xx', apiError({ status: 504 }), 'failed'],
      ['연결 끊김', new NetworkError(), 'network'],
    ])('%s는 업로드 단계 실패로 바꾼다', async (_label, cause, reason) => {
      vi.mocked(uploadApi.createImageUpload).mockRejectedValue(cause);

      const error = await settle(uploadImageAndGetUrl(pngFile()));

      expect(error).toBeInstanceOf(ImageUploadError);
      expect(error).toMatchObject({ reason });
    });

    it('스토리지 PUT이 던진 ImageUploadError는 그대로 둔다', async () => {
      const cause = new ImageUploadError('storageUnavailable');

      vi.mocked(uploadApi.putImage).mockRejectedValue(cause);

      expect(await settle(uploadImageAndGetUrl(pngFile()))).toBe(cause);
    });

    it('로그인 만료처럼 단계와 무관하게 뜻이 같은 ApiError는 그대로 둔다', async () => {
      const cause = apiError({ status: 401, code: SERVER_ERROR_CODE.NOT_LOGGED_IN });

      vi.mocked(uploadApi.createImageUpload).mockRejectedValue(cause);

      expect(await settle(uploadImageAndGetUrl(pngFile()))).toBe(cause);
    });
  });

  describe('미리 올리기', () => {
    it('올리는 중에 본 요청이 와도 한 번만 올리고 같은 주소를 준다', async () => {
      const file = pngFile();

      startImageUpload(file);

      expect(await settle(uploadImageAndGetUrl(file))).toBe(ready.publicUrl);
      expect(uploadApi.createImageUpload).toHaveBeenCalledTimes(1);
    });

    it('잠깐의 실패였으면 본 요청이 다시 올린다', async () => {
      const file = pngFile();

      vi.mocked(uploadApi.createImageUpload).mockRejectedValueOnce(new NetworkError());
      startImageUpload(file);
      await vi.runAllTimersAsync();

      expect(await settle(uploadImageAndGetUrl(file))).toBe(ready.publicUrl);
      expect(uploadApi.createImageUpload).toHaveBeenCalledTimes(2);
    });
  });

  describe('파일별 상태', () => {
    it('올리는 동안 uploading이었다가 통과하면 idle이 되고, 바뀔 때마다 알린다', async () => {
      const file = pngFile();
      const seen: string[] = [];
      const unsubscribe = subscribeImageUploadStates(() => seen.push(getImageUploadState(file)));

      expect(getImageUploadState(file)).toBe('idle');
      startImageUpload(file);
      await vi.runAllTimersAsync();
      unsubscribe();
      startImageUpload(pngFile());
      await vi.runAllTimersAsync();

      expect(seen).toEqual(['uploading', 'idle']);
    });

    it.each([
      [SERVER_ERROR_CODE.INVALID_IMAGE, 'unsupportedType'],
      [SERVER_ERROR_CODE.IMAGE_TOO_MANY_FRAMES, 'tooManyFrames'],
      [SERVER_ERROR_CODE.IMAGE_TOO_LARGE, 'tooLarge'],
    ])('거절(%s)되면 이유가 상태로 남는다', async (code, state) => {
      vi.mocked(uploadApi.completeImageUpload).mockRejectedValue(apiError({ code }));
      const file = pngFile();

      startImageUpload(file);
      await vi.runAllTimersAsync();

      expect(getImageUploadState(file)).toBe(state);
    });

    it.each([
      ['한도', apiError({ status: 429, code: SERVER_ERROR_CODE.UPLOAD_LIMIT_PER_MINUTE })],
      ['연결 끊김', new NetworkError()],
      ['서버 오류', apiError({ status: 503 })],
    ])('시간이 지나면 풀리는 실패(%s)는 거절로 보이지 않는다', async (_label, cause) => {
      vi.mocked(uploadApi.createImageUpload).mockRejectedValue(cause);
      const file = pngFile();

      startImageUpload(file);
      await vi.runAllTimersAsync();

      expect(getImageUploadState(file)).toBe('idle');
    });
  });

  // 로그아웃한 화면에서 토큰 없이 요청하면 401을 받아 로그인 페이지로 이동한다(client.ts)
  describe('올리는 중에 로그인 상태가 바뀌면 더 요청하지 않는다', () => {
    const changes = [
      [
        '로그아웃',
        () => {
          useAuthStore.getState().clearAuth();
          AuthEpochUtil.markLogout();
        },
        SessionChangedError,
      ],
      [
        '다른 계정으로 로그인',
        () => {
          useAuthStore.getState().setAuth('other-token');
          AuthEpochUtil.markLogin();
        },
        SessionChangedError,
      ],
      ['로그인 만료', () => useAuthStore.getState().clearAuth(), SessionExpiredError],
    ] as const;

    it.each(changes)('%s: 검사를 확인하던 중', async (_label, change, expected) => {
      vi.mocked(uploadApi.completeImageUpload).mockResolvedValue(processing);
      const file = pngFile();
      const result = uploadImageAndGetUrl(file).catch((e: unknown) => e);

      await vi.advanceTimersByTimeAsync(1_500);
      expect(uploadApi.completeImageUpload).toHaveBeenCalledTimes(1);

      change();
      await vi.runAllTimersAsync();

      expect(await result).toBeInstanceOf(expected);
      expect(uploadApi.completeImageUpload).toHaveBeenCalledTimes(1);
      expect(getImageUploadState(file)).toBe('idle');
    });

    it.each(changes)('%s: 이미지를 줄이던 중', async (_label, change, expected) => {
      let finishResize: (file: File) => void = () => undefined;

      vi.mocked(resizeImageFile).mockImplementation(
        () => new Promise((resolve) => (finishResize = resolve))
      );
      const file = pngFile();
      const result = uploadImageAndGetUrl(file).catch((e: unknown) => e);

      await vi.advanceTimersByTimeAsync(0);

      change();
      finishResize(file);
      await vi.runAllTimersAsync();

      expect(await result).toBeInstanceOf(expected);
      expect(uploadApi.createImageUpload).not.toHaveBeenCalled();
    });

    it('로그아웃한 뒤에는 뺀 이미지를 지우라고 요청하지 않는다', async () => {
      const file = pngFile();

      await settle(uploadImageAndGetUrl(file));
      useAuthStore.getState().clearAuth();

      discardUploadedImages([file]);
      await vi.runAllTimersAsync();

      expect(uploadApi.deleteImageUpload).not.toHaveBeenCalled();
    });
  });

  describe('버리기', () => {
    it('올린 이미지를 서버에서 지우고, 다시 쓰면 새로 올린다', async () => {
      const file = pngFile();

      await settle(uploadImageAndGetUrl(file));

      discardUploadedImages([file]);
      await vi.runAllTimersAsync();

      expect(uploadApi.deleteImageUpload).toHaveBeenCalledExactlyOnceWith(upload.uploadId);

      await settle(uploadImageAndGetUrl(file));
      expect(uploadApi.createImageUpload).toHaveBeenCalledTimes(2);
    });

    // 검사 중인 이미지는 서버가 지우지 않고 성공으로 답한다
    it('올리는 중이면 검사가 끝난 뒤에 지운다', async () => {
      let finishCheck: (result: typeof ready) => void = () => undefined;

      vi.mocked(uploadApi.completeImageUpload).mockImplementation(
        () => new Promise((resolve) => (finishCheck = resolve as typeof finishCheck))
      );
      const file = pngFile();

      startImageUpload(file);
      discardUploadedImages([file]);
      await vi.advanceTimersByTimeAsync(5_000);

      expect(uploadApi.completeImageUpload).toHaveBeenCalled();
      expect(uploadApi.deleteImageUpload).not.toHaveBeenCalled();

      finishCheck(ready);
      await vi.runAllTimersAsync();

      expect(uploadApi.deleteImageUpload).toHaveBeenCalledExactlyOnceWith(upload.uploadId);
    });

    it('올리지 않았거나, 실패했거나, 저장됐는지 몰라 잊은 파일은 지우지 않는다', async () => {
      const untouched = pngFile();
      const failed = pngFile();
      const forgotten = pngFile();

      await settle(uploadImageAndGetUrl(forgotten));
      forgetUploadedImages([forgotten]);
      vi.mocked(uploadApi.completeImageUpload).mockRejectedValue(
        apiError({ code: SERVER_ERROR_CODE.INVALID_IMAGE })
      );
      startImageUpload(failed);

      discardUploadedImages([untouched, failed, forgotten]);
      await vi.runAllTimersAsync();

      expect(uploadApi.deleteImageUpload).not.toHaveBeenCalled();
    });

    it('지우지 못해도 오류를 남기지 않는다', async () => {
      vi.mocked(uploadApi.deleteImageUpload).mockRejectedValue(new NetworkError());
      const file = pngFile();

      await settle(uploadImageAndGetUrl(file));

      discardUploadedImages([file]);
      await vi.runAllTimersAsync();

      // 받지 않은 거부가 있으면 Vitest가 이 파일을 실패로 만든다
      expect(uploadApi.deleteImageUpload).toHaveBeenCalledTimes(1);
    });
  });
});
