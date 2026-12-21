import dayjs from 'dayjs';
import { uploadApi } from '@/shared/api/upload.api';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { isAllowedImageType } from '@/shared/lib/image/imageFormat';
import { resizeImageFile } from '@/shared/lib/image/resizeImage';
import {
  ApiError,
  ImageUploadError,
  ImageUploadFailureReason,
  NetworkError,
  SessionChangedError,
  SessionExpiredError,
  UserFacingError,
} from '@/shared/types/common.type';
import { useAuthStore } from '@/shared/store/auth.store';
import { AuthEpochUtil } from '@/shared/utils/auth-epoch.util';

const REASON_BY_CODE: Readonly<Record<string, ImageUploadFailureReason | undefined>> = {
  [SERVER_ERROR_CODE.INVALID_IMAGE]: 'unsupportedType',
  [SERVER_ERROR_CODE.IMAGE_TOO_LARGE]: 'tooLarge',
  [SERVER_ERROR_CODE.IMAGE_TOO_COMPLEX]: 'tooLarge',
  [SERVER_ERROR_CODE.IMAGE_TOO_MANY_FRAMES]: 'tooManyFrames',
  [SERVER_ERROR_CODE.UPLOAD_LIMIT_PER_MINUTE]: 'limitPerMinute',
  [SERVER_ERROR_CODE.UPLOAD_LIMIT_PER_HOUR]: 'limitPerHour',
};

// 업로드 단계의 실패를 ImageUploadError로 모은다 - 본 요청(댓글 등록 등)의 실패와 구분해야 같은
// 429·네트워크라도 알맞은 안내를 고를 수 있다. 업로드 API의 5xx도 여기서 바꾼다 - 그대로 두면 504가 "본 요청이
// 저장됐는지 모름"으로 읽힌다. 로그인 만료·보안 정책 차단처럼 단계와 무관하게 뜻이 같은 ApiError는 그대로 둔다.
function toImageUploadError(error: unknown): unknown {
  if (error instanceof NetworkError) {
    return new ImageUploadError('network');
  }

  if (!(error instanceof ApiError)) {
    return error;
  }

  const reason = REASON_BY_CODE[error.code];

  if (reason) {
    return new ImageUploadError(reason, error.retryAfterSeconds);
  }

  if (error.status === 429) {
    return new ImageUploadError('busy');
  }

  if (error.status >= 500) {
    return new ImageUploadError('failed');
  }

  return error;
}

// createImageBitmap은 파일 용량이 아니라 디코드된 픽셀 수만큼 메모리를 쓴다. 고해상도 이미지 여러 장을 한 번에 고르기
// 쉬우므로 줄이기는 두 줄로 세워 동시에 두 장까지만 한다.
const resizeLanes: Promise<unknown>[] = [Promise.resolve(), Promise.resolve()];
let nextLane = 0;

function resizeInTurn(...args: Parameters<typeof resizeImageFile>): Promise<File> {
  const lane = nextLane;

  nextLane = (nextLane + 1) % resizeLanes.length;

  const resized = (resizeLanes[lane] ?? Promise.resolve()).then(() => resizeImageFile(...args));

  // 앞 파일이 실패해도 뒤 파일은 이어서 한다
  resizeLanes[lane] = resized.catch(() => undefined);

  return resized;
}

const hasToken = () => !!useAuthStore.getState().accessToken;

/**
 * 지금 로그인 상태를 기억해 두고, 부를 때마다 그대로인지 보는 함수를 돌려준다. 올리기는 화면이 기다리지 않는 사이에도
 * 이어지므로 요청마다 확인한다 - 로그아웃한 화면에서 토큰 없이 요청하면 401을 받아 로그인 페이지로 이동하고(client.ts),
 * 다른 계정으로 로그인했으면 그 계정으로 요청이 나간다. 기준은 assertMutationAuthEpochUnchanged와 같다.
 */
function rememberSession(): () => void {
  const epoch = AuthEpochUtil.ofToken();
  const hadToken = hasToken();

  return () => {
    if (AuthEpochUtil.hasChangedSince(epoch)) {
      throw new SessionChangedError();
    }

    if (hadToken && !hasToken()) {
      throw new SessionExpiredError();
    }
  };
}

// 보통 2초 안에 끝난다(2026-12-15 서울 측정, 95%가 1.84초). 큰 GIF처럼 오래 걸리면 그 뒤로 2초마다 본다.
const FIRST_CHECKS = 5;
const FIRST_CHECK_INTERVAL_MS = 1_000;
const CHECK_INTERVAL_MS = 2_000;
const CHECK_TIMEOUT_MS = 60_000;
const MAX_FAILED_CHECKS_IN_A_ROW = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 검사는 이미 돌고 있으므로 확인 요청이 잠깐 실패한 것만으로 다시 올리게 하지 않는다
function isTemporaryCheckFailure(error: unknown): boolean {
  return (
    error instanceof NetworkError ||
    (error instanceof ApiError && (error.status >= 500 || error.status === 429))
  );
}

async function waitUntilReady(uploadId: string, assertSameSession: () => void): Promise<string> {
  const startedAt = performance.now();
  let failedInARow = 0;

  for (let check = 0; performance.now() - startedAt < CHECK_TIMEOUT_MS; check += 1) {
    await sleep(check < FIRST_CHECKS ? FIRST_CHECK_INTERVAL_MS : CHECK_INTERVAL_MS);
    assertSameSession();

    try {
      const { status, publicUrl } = await uploadApi.completeImageUpload(uploadId);

      if (status === 'READY' && publicUrl) {
        return publicUrl;
      }

      failedInARow = 0;
    } catch (error) {
      failedInARow += 1;

      if (!isTemporaryCheckFailure(error) || failedInARow >= MAX_FAILED_CHECKS_IN_A_ROW) {
        throw error;
      }
    }
  }

  throw new ImageUploadError('checkDelayed');
}

type ResizeOptions = Parameters<typeof resizeImageFile>[2];

interface UploadedImage {
  uploadId: string;
  url: string;
}

async function upload(
  file: File,
  maxDimension: number,
  options?: ResizeOptions
): Promise<UploadedImage> {
  const assertSameSession = rememberSession();
  const resized = await resizeInTurn(file, maxDimension, options);

  // 첨부·아바타 선택 단계에서 이미 허용 형식만 받으므로 정상 경로에서는 걸리지 않는다. 실제 판정은 서버가 파일 내용으로 한다
  if (!isAllowedImageType(resized.type)) {
    throw new UserFacingError(TEXTS.validation.imageFileOnly);
  }

  assertSameSession();

  try {
    const { uploadId, uploadUrl } = await uploadApi.createImageUpload(resized);

    await uploadApi.putImage(uploadUrl, resized);

    return { uploadId, url: await waitUntilReady(uploadId, assertSameSession) };
  } catch (error) {
    throw toImageUploadError(error);
  }
}

// 다섯 장 중 한 장이 거절돼 다시 등록할 때 통과한 네 장을 또 올리지 않는다 - 다시 올리면 1분 한도에 바로 걸린다. 등록에
// 실패한 폼은 같은 File 객체를 되돌려 받으므로 File을 키로 두면 그 폼 안에서만 다시 쓰이고, 등록에 성공해 폼이 첨부를
// 비우면 함께 사라진다. BE는 24시간 동안 아무도 안 쓴 이미지를 지우므로(OrphanImageGCService.MIN_AGE) 그보다 일찍 버린다.
const REUSE_HOURS = 12;
const uploads = new WeakMap<File, { uploaded: Promise<UploadedImage>; startedAt: dayjs.Dayjs }>();

// 그 이미지를 바꾸거나 빼야만 풀리는 실패. 한도·연결 끊김은 시간이 지나면 풀려 여기 넣지 않는다
const REJECTION_REASONS = ['unsupportedType', 'tooLarge', 'tooManyFrames'] as const;

export type ImageRejectionReason = (typeof REJECTION_REASONS)[number];

/** 첨부 화면에 보일 상태. 올리기 전·통과·잠깐의 실패는 모두 idle이다(잠깐의 실패는 등록할 때 다시 올린다) */
export type ImageUploadState = 'idle' | 'uploading' | ImageRejectionReason;

const states = new WeakMap<File, ImageUploadState>();
const stateListeners = new Set<() => void>();

function setImageUploadState(file: File, state: ImageUploadState): void {
  states.set(file, state);
  stateListeners.forEach((notify) => notify());
}

function toFailedState(error: unknown): ImageUploadState {
  if (!(error instanceof ImageUploadError)) {
    return 'idle';
  }

  return REJECTION_REASONS.find((reason) => reason === error.reason) ?? 'idle';
}

export function getImageUploadState(file: File): ImageUploadState {
  return states.get(file) ?? 'idle';
}

export function subscribeImageUploadStates(onChange: () => void): () => void {
  stateListeners.add(onChange);

  return () => stateListeners.delete(onChange);
}

/**
 * 올린 이미지를 다시 쓰지 않게 한다. 본 요청이 저장됐는지 모를 때 부른다 - 저장된 글을 사용자가 지우면 BE가 그 이미지도
 * 지우므로, 같은 폼에서 다시 등록하면 없는 이미지의 주소가 저장된다.
 */
export function forgetUploadedImages(files: File[] = []): void {
  files.forEach((file) => uploads.delete(file));
}

/**
 * 등록을 기다리지 않고 미리 올린다. 인자는 본 요청이 uploadImageAndGetUrl에 주는 것과 같아야 한다 - 본 요청이 이 결과를
 * 그대로 이어받는다. 실패는 여기서 알리지 않는다. 거절은 상태로 보이고, 나머지는 본 요청이 다시 올린다.
 */
export function startImageUpload(...args: Parameters<typeof uploadImageAndGetUrl>): void {
  uploadImageAndGetUrl(...args).catch(() => undefined);
}

/**
 * 폼에서 뺀 이미지를 서버에서도 지운다. 올리는 중이면 끝난 뒤에 지운다 - 검사 중인 이미지는 서버가 지우지 않는다. 지우지
 * 못하거나 로그아웃한 뒤면 그대로 둔다 - 쓰이지 않는 이미지는 BE 자동 정리가 지운다. 저장했거나 저장됐는지 모르는 파일에는
 * 부르지 않는다.
 */
export function discardUploadedImages(files: File[] = []): void {
  files.forEach((file) => {
    const upload = uploads.get(file);

    uploads.delete(file);

    upload?.uploaded
      .then(({ uploadId }) => (hasToken() ? uploadApi.deleteImageUpload(uploadId) : undefined))
      .catch(() => undefined);
  });
}

/**
 * 파일을 리사이즈해 올리고, 서버가 내용을 검사해 새로 그린 이미지의 공개 URL을 반환한다. 이미 올린 파일이면 그 URL을 준다.
 * maxDimension은 용도별 상한(아바타 512, 댓글 이미지 1600).
 * 원본을 저장하지 않는 구조라 이 값이 곧 영구 화질 상한이다 - 라이트박스 확대 시 레티나에서도
 * 알아볼 수 있게 1024에서 상향했다.
 * options는 resizeImageFile로 그대로 전달한다(예: 아바타는 skipGifResize: false).
 */
export async function uploadImageAndGetUrl(
  file: File,
  maxDimension = 1600,
  options?: ResizeOptions
): Promise<string> {
  const previous = uploads.get(file);

  if (previous && dayjs().diff(previous.startedAt, 'hour') < REUSE_HOURS) {
    return (await previous.uploaded).url;
  }

  const uploaded = upload(file, maxDimension, options);

  uploads.set(file, { uploaded, startedAt: dayjs() });
  setImageUploadState(file, 'uploading');

  try {
    const { url } = await uploaded;

    setImageUploadState(file, 'idle');

    return url;
  } catch (error) {
    uploads.delete(file);
    setImageUploadState(file, toFailedState(error));
    throw error;
  }
}
