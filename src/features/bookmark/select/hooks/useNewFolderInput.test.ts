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
import { useNewFolderInput } from '@/features/bookmark/select/hooks/useNewFolderInput';

let queryClient: QueryClient;

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

beforeEach(() => {
  queryClient = createTestQueryClient();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useNewFolderInput', () => {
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
    const { result } = renderHook(() => useNewFolderInput({ onCreated }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setNewFolderName('폴더'));
    await act(async () => result.current.handleCreateAndSelect());

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.folderNameDuplicate)
    );
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(onCreated).not.toHaveBeenCalled();
    expect(result.current.newFolderName).toBe('폴더');
  });

  it('응답을 끝내 못 받으면 실패라고 단정하지 않는다', async () => {
    server.use(http.post(url(API_ENDPOINTS.bookmark.folders), () => HttpResponse.error()));
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useNewFolderInput({ onCreated: vi.fn() }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setNewFolderName('폴더'));
    await act(async () => result.current.handleCreateAndSelect());

    await waitFor(() => expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.outcomeUnknown));
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it('그 밖의 실패는 지금처럼 생성 실패 안내를 띄운다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          { status: 500, code: 'SERVER_ERROR', message: '', timestamp: '' },
          { status: 500 }
        )
      )
    );
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useNewFolderInput({ onCreated: vi.fn() }), {
      wrapper: Wrapper,
    });

    act(() => result.current.setNewFolderName('폴더'));
    await act(async () => result.current.handleCreateAndSelect());

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.folderCreateFailedFull)
    );
  });

  it('처음 채운 이름의 앞뒤 공백을 빼고 만들고, 연달아 눌러도 한 번만 만든다', async () => {
    const postedNames: string[] = [];

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), async ({ request }) => {
        const { name } = (await request.json()) as { name: string };

        postedNames.push(name);

        return HttpResponse.json(
          {
            status: 201,
            message: 'ok',
            data: { id: 'folder-new', name, sortOrder: 0, bookmarkCount: 0 },
            timestamp: '',
          },
          { status: 201 }
        );
      })
    );
    const onCreated = vi.fn();
    const { result } = renderHook(() => useNewFolderInput({ initialName: ' 제주도 ', onCreated }), {
      wrapper: Wrapper,
    });

    await act(async () => {
      await Promise.all([
        result.current.handleCreateAndSelect(),
        result.current.handleCreateAndSelect(),
      ]);
    });

    expect(postedNames).toEqual(['제주도']);
    expect(onCreated).toHaveBeenCalledTimes(1);
    expect(onCreated).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'folder-new', name: '제주도' })
    );
  });

  it('비어 있거나 상한(15자)을 넘는 이름은 요청하지 않는다', async () => {
    let requested = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () => {
        requested = true;

        return HttpResponse.json({}, { status: 201 });
      })
    );
    const { result } = renderHook(
      () => useNewFolderInput({ initialName: '가'.repeat(16), onCreated: vi.fn() }),
      { wrapper: Wrapper }
    );

    expect(result.current.newFolderNameError).toBe(TEXTS.validation.folderNameTooLong(15, 16));
    await act(async () => result.current.handleCreateAndSelect());
    act(() => result.current.setNewFolderName('   '));
    await act(async () => result.current.handleCreateAndSelect());

    expect(requested).toBe(false);
  });

  it('로그인 만료로 끝나면 실패 토스트를 띄우지 않는다(안내는 만료 정리가 맡는다)', async () => {
    // 보호 경로의 만료는 무음 만료로 끝난다(comment.queries.test.ts 선례)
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
    const { result } = renderHook(() => useNewFolderInput({ initialName: '제주도', onCreated }), {
      wrapper: Wrapper,
    });

    await act(async () => result.current.handleCreateAndSelect());

    expect(requested).toBe(true);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(onCreated).not.toHaveBeenCalled();
  });
});
