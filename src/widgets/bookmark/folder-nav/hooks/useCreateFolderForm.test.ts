import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { createElement, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createTestQueryClient } from '@/test/utils';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { toast } from '@baechan/ui/lib/toast/toast';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';
import { useCreateFolderForm } from '@/widgets/bookmark/folder-nav/hooks/useCreateFolderForm';

let queryClient: QueryClient;

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

// 기본 bookmarkFolderHandlers는 폴더 CRUD(POST)를 등록하지 않고, 등록된 나머지도 API_BASE_URL
// 접두사 없이 등록돼 있다 - url()로 명시 등록.
const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

beforeEach(() => {
  queryClient = createTestQueryClient();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useCreateFolderForm', () => {
  it('15자를 넘기면 입력 아래에 띄울 이유를 돌려주고 요청을 보내지 않는다', async () => {
    let requested = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () => {
        requested = true;

        return HttpResponse.json({}, { status: 201 });
      })
    );
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateFolderForm({ onCreated }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setName('가'.repeat(16)));
    await act(async () => result.current.submit());

    expect(result.current.nameError).toBe('폴더 이름은 15자까지 쓸 수 있어요. (지금 16자)');
    expect(requested).toBe(false);
    expect(onCreated).not.toHaveBeenCalled();
    expect(result.current.name).toBe('가'.repeat(16));
  });

  it('글자 수는 0에서 시작하고, 상한을 넘는 순간이 nameError와 같다', () => {
    const { result } = renderHook(() => useCreateFolderForm({ onCreated: vi.fn() }), {
      wrapper: Wrapper,
    });

    expect(result.current.nameLength).toBe(0);

    act(() => result.current.setName(` ${'가'.repeat(15)} `));

    expect(result.current.nameLength).toBe(15);
    expect(result.current.nameError).toBeNull();

    act(() => result.current.setName('가'.repeat(16)));

    expect(result.current.nameLength).toBe(16);
    expect(result.current.nameError).not.toBeNull();
  });

  it('이름을 넣고 제출하면 POST가 나가고 입력이 비워지며 onCreated가 호출된다', async () => {
    let requestedBody: unknown;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), async ({ request }) => {
        requestedBody = await request.json();

        return HttpResponse.json(
          { status: 201, message: 'ok', data: { id: 'new-folder' }, timestamp: '' },
          { status: 201 }
        );
      })
    );
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateFolderForm({ onCreated }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setName('  새 폴더  '));
    await act(async () => result.current.submit());

    expect(requestedBody).toEqual({ name: '새 폴더' });
    expect(result.current.name).toBe('');
    expect(result.current.nameLength).toBe(0);
    expect(onCreated).toHaveBeenCalledTimes(1);
  });

  it('빈 문자열이면 요청도 onCreated도 없다', async () => {
    let requested = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () => {
        requested = true;

        return HttpResponse.json({}, { status: 201 });
      })
    );
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateFolderForm({ onCreated }), {
      wrapper: Wrapper,
    });

    await act(async () => result.current.submit());

    expect(requested).toBe(false);
    expect(onCreated).not.toHaveBeenCalled();
  });

  it('공백만이면 요청도 onCreated도 없다', async () => {
    let requested = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () => {
        requested = true;

        return HttpResponse.json({}, { status: 201 });
      })
    );
    const { result } = renderHook(() => useCreateFolderForm({ onCreated: vi.fn() }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setName('   '));
    await act(async () => result.current.submit());

    expect(requested).toBe(false);
  });

  it('연속 제출해도 POST는 1회만 나간다 (submittingRef 가드)', async () => {
    let requestCount = 0;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), async () => {
        requestCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 20));

        return HttpResponse.json(
          { status: 201, message: 'ok', data: { id: 'new-folder' }, timestamp: '' },
          { status: 201 }
        );
      })
    );
    const { result } = renderHook(() => useCreateFolderForm({ onCreated: vi.fn() }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setName('폴더'));
    await act(async () => {
      const first = result.current.submit();
      const second = result.current.submit();

      await Promise.all([first, second]);
    });

    expect(requestCount).toBe(1);
  });

  it('실패하면 토스트를 띄우고 onCreated를 호출하지 않는다 (재시도 가능하도록 입력을 지우지 않는다)', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          { status: 500, code: 'SERVER_ERROR', message: '', timestamp: '' },
          { status: 500 }
        )
      )
    );
    const errorSpy = vi.spyOn(toast, 'error');
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateFolderForm({ onCreated }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setName('폴더'));
    await act(async () => result.current.submit());

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.folderCreateFailed)
    );
    expect(onCreated).not.toHaveBeenCalled();
    expect(result.current.name).toBe('폴더');
  });

  it('응답을 끝내 못 받으면 실패라고 단정하지 않고 입력을 지우지 않는다', async () => {
    server.use(http.post(url(API_ENDPOINTS.bookmark.folders), () => HttpResponse.error()));
    const errorSpy = vi.spyOn(toast, 'error');
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateFolderForm({ onCreated }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setName('폴더'));
    await act(async () => result.current.submit());

    await waitFor(() => expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.outcomeUnknown));
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(onCreated).not.toHaveBeenCalled();
    expect(result.current.name).toBe('폴더');
  });

  it('같은 이름의 폴더가 이미 있으면 중복 안내를 띄우고 입력을 지우지 않는다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          {
            status: 409,
            code: SERVER_ERROR_CODE.DUPLICATE_FOLDER_NAME,
            message: '',
            timestamp: '',
          },
          { status: 409 }
        )
      )
    );
    const errorSpy = vi.spyOn(toast, 'error');
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateFolderForm({ onCreated }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setName('폴더'));
    await act(async () => result.current.submit());

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.folderNameDuplicate)
    );
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(onCreated).not.toHaveBeenCalled();
    expect(result.current.name).toBe('폴더');
  });

  it('처음 채울 이름을 받으면 그 이름으로 시작한다', () => {
    const { result } = renderHook(
      () => useCreateFolderForm({ initialName: '제주도', onCreated: vi.fn() }),
      { wrapper: Wrapper }
    );

    expect(result.current.name).toBe('제주도');
    expect(result.current.nameLength).toBe(3);
  });

  it('로그인 만료로 끝나면 실패 토스트를 띄우지 않는다(안내는 만료 정리가 맡는다)', async () => {
    useAuthStore.getState().expireSession('/bookmark');
    let requested = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () => {
        requested = true;

        return HttpResponse.json(
          { status: 401, code: SERVER_ERROR_CODE.NOT_LOGGED_IN, message: '', timestamp: '' },
          { status: 401 }
        );
      })
    );
    const errorSpy = vi.spyOn(toast, 'error');
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateFolderForm({ initialName: '제주도', onCreated }), {
      wrapper: Wrapper,
    });

    await act(async () => result.current.submit());

    expect(requested).toBe(true);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(onCreated).not.toHaveBeenCalled();
  });
});
