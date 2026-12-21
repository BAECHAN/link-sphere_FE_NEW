import { beforeEach, describe, expect, it } from 'vitest';
import type { QueryClient } from '@tanstack/react-query';
import { notificationKeys } from '@/entities/notification/api/notification.keys';
import { prefetchNotifications } from '@/entities/notification/api/notification.queries';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { mockNotification } from '@/mocks/fixtures/notification.fixtures';
import { createQueryClientWithErrorToasts, createTestQueryClient, waitFor } from '@/test/utils';

/** 앱 QueryClient의 기본 유효 시간 (queryClient.ts) */
const APP_STALE_TIME_MS = 3 * 60 * 1000;

function recordListRequests({ status = 200 } = {}) {
  const cursors: (string | null)[] = [];

  server.use(
    http.get('/notifications', ({ request, response }) => {
      cursors.push(new URL(request.url).searchParams.get('cursor'));

      return status === 200
        ? MockEnvelopeUtil.json({ content: [mockNotification], nextCursor: 'cursor-1' })
        : response.untyped(new Response(null, { status }));
    })
  );

  return cursors;
}

describe('prefetchNotifications', () => {
  let queryClient: QueryClient;

  async function prefetchAndSettle() {
    prefetchNotifications(queryClient);
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
  }

  describe('받기에 성공하면', () => {
    beforeEach(() => {
      queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: APP_STALE_TIME_MS });
    });

    it('목록이 읽는 키에 첫 쪽만 넣는다', async () => {
      const cursors = recordListRequests();

      await prefetchAndSettle();

      expect(cursors).toEqual([null]);
      expect(queryClient.getQueryData(notificationKeys.list)).toMatchObject({
        pages: [{ content: [{ id: mockNotification.id }], nextCursor: 'cursor-1' }],
      });
    });

    it('앱 기본 유효 시간 안에는 다시 받지 않고, 지나면 다시 받는다', async () => {
      const cursors = recordListRequests();
      const ageListTo = (ms: number) =>
        queryClient.setQueryData(notificationKeys.list, (data: unknown) => data, {
          updatedAt: Date.now() - ms,
        });

      await prefetchAndSettle();
      ageListTo(APP_STALE_TIME_MS - 10_000);
      await prefetchAndSettle();
      expect(cursors).toHaveLength(1);

      ageListTo(APP_STALE_TIME_MS + 10_000);
      await prefetchAndSettle();
      expect(cursors).toHaveLength(2);
    });
  });

  it('실패해도 토스트를 띄우지 않고, 실패한 쿼리를 지워 열 때 새로 받게 한다', async () => {
    const clientWithToasts = createQueryClientWithErrorToasts();

    queryClient = clientWithToasts.queryClient;
    const cursors = recordListRequests({ status: 500 });

    await prefetchAndSettle();

    expect(cursors.length).toBeGreaterThan(0);
    expect(clientWithToasts.errorToasts).toEqual([]);
    expect(queryClient.getQueryState(notificationKeys.list)).toBeUndefined();
  });
});
