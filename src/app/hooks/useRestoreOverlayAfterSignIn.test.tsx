import { describe, expect, it } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { delay, HttpResponse } from 'msw';
import { http } from '@/mocks/http';
import { server } from '@/mocks/server';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { act, renderWithDataRouter, screen, waitFor, waitRenderingEachStep } from '@/test/utils';
import { useAccountQuery } from '@/entities/account/api/account.queries';
import { createBackClosableOverlayState } from '@/shared/config/back-closable-overlay';
import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { useAuthStore } from '@/shared/store/auth.store';
import { useRestoreOverlayAfterSignIn } from '@/app/hooks/useRestoreOverlayAfterSignIn';

const WRITER = { ...mockAccount, id: 'member-writer' };
const OTHER = { ...mockAccount, id: 'member-other' };
const RESPONSE_DELAY_MS = 40;

function Overlay({ overlayKey }: { overlayKey: 'postMemoDialogOpen' | 'loginDialogOpen' }) {
  const { isOpen } = useBackClosableOverlay(overlayKey);

  return isOpen ? <span>{overlayKey}</span> : null;
}

function Screen() {
  const { data: account } = useAccountQuery();

  useRestoreOverlayAfterSignIn();

  return (
    <>
      <span data-testid="member">{account?.id ?? 'none'}</span>
      <Overlay overlayKey="postMemoDialogOpen" />
      <Overlay overlayKey="loginDialogOpen" />
    </>
  );
}

const memo = () => screen.queryByText('postMemoDialogOpen');

/**
 * 메모 창에 글을 쓰다 로그인이 풀리고 로그인 창이 떴다. 보호 화면처럼 계정 캐시는 그대로 남는다
 * (AuthUtil.applySessionExpired)
 */
async function renderSignedOutWhileWriting({ expiredByAccount = false } = {}) {
  server.use(http.get('/auth/account', () => MockEnvelopeUtil.json(WRITER)));
  useAuthStore.setState({ isAuthenticated: true });

  const rendered = renderWithDataRouter(<Screen />, {
    wrapperOptions: {
      queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
    },
  });

  await waitFor(() => expect(screen.getByTestId('member')).toHaveTextContent(WRITER.id));

  act(() => OverlayEntry.open('postMemoDialogOpen'));

  if (expiredByAccount) {
    server.use(http.get('/auth/account', () => new HttpResponse(null, { status: 500 })));
    await act(() => rendered.queryClient.invalidateQueries());
  }

  act(() => {
    OverlayEntry.holdForSignIn();
    useAuthStore.setState({
      isAuthenticated: false,
      signedOutInPlace: { reason: 'expired', pathname: window.location.pathname },
    });
    OverlayEntry.openRequired('loginDialogOpen', {
      state: createBackClosableOverlayState('loginDialogOpen'),
    });
  });

  expect(memo()).toBeNull();
  expect(screen.getByTestId('member')).toHaveTextContent(WRITER.id);

  return rendered;
}

/** 로그인에 성공했다 - 모든 캐시를 낡은 것으로 표시하고(useLoginMutation) 로그인 창이 닫힌다 */
async function signIn({
  queryClient,
  router,
}: Awaited<ReturnType<typeof renderSignedOutWhileWriting>>) {
  act(() => {
    useAuthStore.setState({ isAuthenticated: true, signedOutInPlace: null });
    void queryClient.invalidateQueries();
  });
  await act(() => router.navigate(-1));
}

function respondWithMember(member: typeof WRITER) {
  server.use(
    http.get('/auth/account', async () => {
      await delay(RESPONSE_DELAY_MS);

      return MockEnvelopeUtil.json(member);
    })
  );
}

describe('useRestoreOverlayAfterSignIn', () => {
  it('같은 회원이면 계정을 새로 받은 뒤에 창을 다시 연다', async () => {
    const rendered = await renderSignedOutWhileWriting();

    respondWithMember(WRITER);
    await signIn(rendered);

    // 남아 있던 계정은 같은 회원이지만 로그인하기 전에 받은 것이다
    expect(memo()).toBeNull();
    await waitFor(() => expect(memo()).toBeInTheDocument());
  });

  it('다른 회원이면 새 계정이 오기 전에도 온 뒤에도 열지 않는다', async () => {
    const rendered = await renderSignedOutWhileWriting();

    respondWithMember(OTHER);
    await signIn(rendered);

    for (let waited = 0; waited < RESPONSE_DELAY_MS * 3; waited += 5) {
      expect(memo()).toBeNull();
      await waitRenderingEachStep(5);
    }

    expect(screen.getByTestId('member')).toHaveTextContent(OTHER.id);
    expect(memo()).toBeNull();
  });

  it('로그인 창이 닫히기 전에는 열지 않는다 - 닫는 뒤로가기가 되살린 창을 닫는다', async () => {
    const { queryClient, router } = await renderSignedOutWhileWriting();

    act(() => {
      useAuthStore.setState({ isAuthenticated: true });
      void queryClient.invalidateQueries();
    });
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));

    expect(memo()).toBeNull();

    await act(() => router.navigate(-1));

    expect(memo()).toBeInTheDocument();
  });

  it('계정 조회가 실패하며 로그인이 풀렸어도 새 계정을 기다렸다가 다시 연다', async () => {
    const rendered = await renderSignedOutWhileWriting({ expiredByAccount: true });

    respondWithMember(WRITER);
    await signIn(rendered);

    await waitFor(() => expect(memo()).toBeInTheDocument());
  });

  it('계정을 끝내 받지 못하면 되살리지 않고, 다른 창을 열 수 있게 한다', async () => {
    const rendered = await renderSignedOutWhileWriting();

    server.use(http.get('/auth/account', () => new HttpResponse(null, { status: 500 })));
    await signIn(rendered);
    await waitFor(() => expect(rendered.queryClient.isFetching()).toBe(0));

    expect(memo()).toBeNull();

    act(() => OverlayEntry.open('postMemoDialogOpen'));

    expect(memo()).toBeInTheDocument();
  });

  it('다시 로그인한 뒤 창이 돌아오기 전에 직접 로그아웃했으면, 또 로그인해도 되살리지 않는다', async () => {
    const rendered = await renderSignedOutWhileWriting();

    server.use(http.get('/auth/account', () => delay('infinite')));
    await signIn(rendered);
    // 직접 로그아웃하면 쓰던 화면에 두지 않는다(signedOutInPlace가 비어 있다)
    act(() => useAuthStore.setState({ isAuthenticated: false, signedOutInPlace: null }));

    server.use(http.get('/auth/account', () => MockEnvelopeUtil.json(WRITER)));
    await act(() => rendered.queryClient.cancelQueries());
    act(() => {
      useAuthStore.setState({ isAuthenticated: true });
      void rendered.queryClient.invalidateQueries();
    });
    await waitFor(() => expect(rendered.queryClient.isFetching()).toBe(0));

    expect(memo()).toBeNull();
  });
});
