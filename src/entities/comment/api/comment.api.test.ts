import { describe, it, expect, vi, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { commentApi } from '@/entities/comment/api/comment.api';
import { IDEMPOTENCY_KEY_HEADER } from '@/shared/config/api';
import { uploadImageAndGetUrl } from '@/shared/lib/upload/uploadImageAndGetUrl';
import { ImageUploadError } from '@/shared/types/common.type';

vi.mock('@/shared/lib/upload/uploadImageAndGetUrl', () => ({
  uploadImageAndGetUrl: vi.fn(),
}));

function fakeImageFile(name: string): File {
  return new File([], name, { type: 'image/png' });
}

function jsonComment() {
  return HttpResponse.json(
    { status: 201, message: 'ok', data: mockComment, timestamp: new Date().toISOString() },
    { status: 201 }
  );
}

describe('commentApi.createComment - 이미지 업로드 동시성·순서', () => {
  beforeEach(() => {
    vi.mocked(uploadImageAndGetUrl).mockReset();
    // 이 테스트 파일이 실제로 요청하는 경로(/api/post/:id/comment)를 명시적으로 등록한다 -
    // src/mocks/handlers의 전역 핸들러는 /api 접두사 없이 등록돼 있어 매칭되지 않는다.
    server.use(http.post('/api/post/:id/comment', () => jsonComment()));
  });

  // 나눠서 시작하면 검사 결과를 기다리는 시간이 장수만큼 쌓인다. 메모리를 쓰는 줄이기만 uploadImageAndGetUrl이 두 장씩 한다.
  it('5장을 모두 함께 시작한다', async () => {
    let activeCount = 0;
    let maxActiveCount = 0;

    vi.mocked(uploadImageAndGetUrl).mockImplementation(async (file: File) => {
      activeCount += 1;
      maxActiveCount = Math.max(maxActiveCount, activeCount);
      await new Promise((resolve) => setTimeout(resolve, 10));
      activeCount -= 1;

      return `https://example.com/${file.name}`;
    });

    const images = [1, 2, 3, 4, 5].map((n) => fakeImageFile(`img${n}.png`));

    await commentApi.createComment('post-1', { content: '내용', images }, 'key-1');

    expect(maxActiveCount).toBe(5);
    expect(uploadImageAndGetUrl).toHaveBeenCalledTimes(5);
  });

  it('먼저 시작한 파일이 늦게 끝나도 요청 바디의 이미지 순서는 입력 순서를 유지한다', async () => {
    // 완료 순서와 입력 순서를 일부러 어긋나게 만든다.
    const delays: Record<string, number> = {
      'img1.png': 30,
      'img2.png': 5,
      'img3.png': 30,
      'img4.png': 5,
      'img5.png': 5,
    };

    vi.mocked(uploadImageAndGetUrl).mockImplementation(async (file: File) => {
      await new Promise((resolve) => setTimeout(resolve, delays[file.name] ?? 5));

      return `https://example.com/${file.name}`;
    });

    let capturedImages: string[] = [];

    server.use(
      http.post('/api/post/:id/comment', async ({ request }) => {
        const body = (await request.json()) as { images: string[] };

        capturedImages = body.images;

        return jsonComment();
      })
    );

    const images = [1, 2, 3, 4, 5].map((n) => fakeImageFile(`img${n}.png`));

    await commentApi.createComment('post-1', { content: '내용', images }, 'key-1');

    expect(capturedImages).toEqual([
      'https://example.com/img1.png',
      'https://example.com/img2.png',
      'https://example.com/img3.png',
      'https://example.com/img4.png',
      'https://example.com/img5.png',
    ]);
  });
});

describe('commentApi - 실패한 이미지의 순번', () => {
  const rejectFile = (name: string) => {
    vi.mocked(uploadImageAndGetUrl)
      .mockReset()
      .mockImplementation((file: File) =>
        file.name === name
          ? Promise.reject(new ImageUploadError('unsupportedType'))
          : Promise.resolve(`https://example.com/${file.name}`)
      );
  };

  it('여러 장이면 첨부한 순서로 몇 번째인지 싣는다', async () => {
    rejectFile('b.png');
    const images = [fakeImageFile('a.png'), fakeImageFile('b.png')];

    await expect(
      commentApi.createComment('post-1', { content: '내용', images }, 'key-1')
    ).rejects.toMatchObject({ reason: 'unsupportedType', position: 2 });
  });

  it('수정 폼은 이미 있던 이미지까지 합쳐 센다', async () => {
    rejectFile('a.png');

    await expect(
      commentApi.updateComment('comment-1', {
        content: '내용',
        existingImages: ['https://example.com/1.webp', 'https://example.com/2.webp'],
        images: [fakeImageFile('a.png')],
      })
    ).rejects.toMatchObject({ position: 3 });
  });

  it('한 장뿐이면 순번이 없다', async () => {
    rejectFile('a.png');

    const error: unknown = await commentApi
      .createComment('post-1', { content: '내용', images: [fakeImageFile('a.png')] }, 'key-1')
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ImageUploadError);
    expect(error).toHaveProperty('position', undefined);
  });

  // 올리는 중인 파일을 다시 등록하면 두 요청이 같은 실패를 받는다(uploadImageAndGetUrl이 File마다 결과를 하나만 둔다)
  it('두 장 중 한 장을 빼고 바로 다시 등록하면 남은 한 장에는 순번이 없다', async () => {
    let rejectShared: (error: ImageUploadError) => void = () => undefined;
    const shared = new Promise<string>((_resolve, reject) => {
      rejectShared = reject;
    });

    vi.mocked(uploadImageAndGetUrl)
      .mockReset()
      .mockImplementation((file: File) =>
        file.name === 'a.png' ? Promise.reject(new ImageUploadError('unsupportedType')) : shared
      );
    const second = fakeImageFile('b.png');

    await commentApi
      .createComment('post-1', { content: '내용', images: [fakeImageFile('a.png'), second] }, 'k')
      .catch(() => undefined);

    const retried = commentApi
      .createComment('post-1', { content: '내용', images: [second] }, 'k')
      .catch((e: unknown) => e);

    rejectShared(new ImageUploadError('unsupportedType'));

    expect(await retried).toHaveProperty('position', undefined);
  });
});

describe('commentApi - Idempotency-Key', () => {
  it('댓글·답글 요청에 받은 키를 헤더로 싣는다', async () => {
    const received: (string | null)[] = [];
    const capture = ({ request }: { request: Request }) => {
      received.push(request.headers.get(IDEMPOTENCY_KEY_HEADER));

      return jsonComment();
    };

    server.use(
      http.post('/api/post/:id/comment', capture),
      http.post('/api/comment/:id/reply', capture)
    );

    await commentApi.createComment('post-1', { content: '내용' }, 'comment-key');
    await commentApi.createReply('comment-1', { content: '내용' }, 'reply-key');

    expect(received).toEqual(['comment-key', 'reply-key']);
  });
});
