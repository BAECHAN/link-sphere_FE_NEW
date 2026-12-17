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
import { useCreateFolderFromQuery } from '@/entities/bookmark/folder/hooks/useCreateFolderFromQuery';

let queryClient: QueryClient;
let postedNames: string[];

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;
const FAILED_MESSAGE = TEXTS.messages.error.folderCreateFailed;

function respondCreated() {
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
}

function respondError(status: number, code: string) {
  server.use(
    http.post(url(API_ENDPOINTS.bookmark.folders), () => {
      postedNames.push('(error)');

      return HttpResponse.json({ status, code, message: '', timestamp: '' }, { status });
    })
  );
}

function renderCreate(onCreated = vi.fn()) {
  const { result } = renderHook(
    () => useCreateFolderFromQuery({ onCreated, failedMessage: FAILED_MESSAGE }),
    { wrapper: Wrapper }
  );

  return { result, onCreated };
}

beforeEach(() => {
  queryClient = createTestQueryClient();
  postedNames = [];
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useCreateFolderFromQuery (docs/BOOKMARK.md §5 "폴더 이름 검색")', () => {
  it('검색어의 앞뒤 공백을 빼고 만들고, 만든 폴더로 onCreated를 부른다', async () => {
    respondCreated();
    const { result, onCreated } = renderCreate();

    await act(async () => result.current.createFromQuery('  제주도 '));

    expect(postedNames).toEqual(['제주도']);
    expect(onCreated).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'folder-new', name: '제주도' })
    );
  });

  it('연달아 눌러도 한 번만 만든다', async () => {
    respondCreated();
    const { result, onCreated } = renderCreate();

    await act(async () => {
      await Promise.all([
        result.current.createFromQuery('제주도'),
        result.current.createFromQuery('제주도'),
      ]);
    });

    expect(postedNames).toEqual(['제주도']);
    expect(onCreated).toHaveBeenCalledTimes(1);
  });

  it('빈 검색어나 이름 상한(15자)을 넘는 검색어는 요청하지 않는다', async () => {
    respondCreated();
    const { result, onCreated } = renderCreate();

    await act(async () => result.current.createFromQuery('   '));
    await act(async () => result.current.createFromQuery('가'.repeat(16)));

    expect(postedNames).toEqual([]);
    expect(onCreated).not.toHaveBeenCalled();
  });

  it('같은 이름의 폴더가 있으면 중복 안내를 띄운다', async () => {
    respondError(409, SERVER_ERROR_CODE.DUPLICATE_FOLDER_NAME);
    const errorSpy = vi.spyOn(toast, 'error');
    const { result, onCreated } = renderCreate();

    await act(async () => result.current.createFromQuery('제주도'));

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.folderNameDuplicate)
    );
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(onCreated).not.toHaveBeenCalled();
  });

  it('그 밖의 실패는 호출한 쪽이 넘긴 문구로 안내한다', async () => {
    respondError(500, 'SERVER_ERROR');
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderCreate();

    await act(async () => result.current.createFromQuery('제주도'));

    await waitFor(() => expect(errorSpy).toHaveBeenCalledWith(FAILED_MESSAGE));
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it('로그인 만료로 끝나면 실패 토스트를 띄우지 않는다(안내는 만료 정리가 맡는다)', async () => {
    // 보호 경로의 만료는 무음 만료로 끝난다(comment.queries.test.ts 선례)
    useAuthStore.getState().expireSession('/bookmark');
    respondError(401, SERVER_ERROR_CODE.NOT_LOGGED_IN);
    const errorSpy = vi.spyOn(toast, 'error');
    const { result, onCreated } = renderCreate();

    await act(async () => result.current.createFromQuery('제주도'));

    expect(postedNames).toEqual(['(error)']);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(onCreated).not.toHaveBeenCalled();
  });
});
