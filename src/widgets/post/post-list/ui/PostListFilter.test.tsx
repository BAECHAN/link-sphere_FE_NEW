import { beforeEach, describe, expect, it } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import { renderWithProviders, userEvent } from '@/test/utils';
import { useLocation, useNavigate } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { useHideBotsStore } from '@/shared/store/hideBots.store';
import { useAuthStore } from '@/shared/store/auth.store';
import { TEXTS } from '@/shared/config/texts';
import { PostListFilter } from '@/widgets/post/post-list/ui/PostListFilter';

// "조건 N개 적용 중" 카운트는 URL 파라미터·검색어 토큰을 조합해 파생되는 값이라,
// 눈에 안 보이는 예외(레거시 필터·이중집계·localStorage 설정)가 조용히 회귀하기 쉽다.

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

// MemoryRouter 내부 URL은 화면에 안 보이므로, 초기화 버튼 클릭 후 URL이 그대로인지
// 검증하기 위한 테스트 전용 프로브.
function LocationSearchProbe() {
  const location = useLocation();

  return <div data-testid="location-search">{location.search}</div>;
}

// 뒤로가기(외부 URL 변경)를 재현하는 테스트 전용 버튼
function BackButton() {
  const navigate = useNavigate();

  return (
    <button type="button" onClick={() => navigate(-1)}>
      test-back
    </button>
  );
}

/** 범위 칩을 켜려면 로그인이 필요하다 - 켜는 동작을 보는 테스트가 렌더 전에 부른다(정리는 src/test/setup.ts) */
function signIn() {
  useAuthStore.getState().setAuth('token');
}

function renderSearch(...initialEntries: string[]) {
  return renderWithProviders(
    <>
      <PostListFilter />
      <LocationSearchProbe />
      <BackButton />
    </>,
    {
      wrapperOptions: { initialEntries },
    }
  );
}

beforeEach(() => {
  useHideBotsStore.setState({ hideBots: false });
  server.use(
    http.get(url(API_ENDPOINTS.common.categoryOption), () =>
      HttpResponse.json(
        {
          status: 200,
          message: 'ok',
          data: [{ id: 1, name: '백엔드' }],
          timestamp: '',
        },
        { status: 200 }
      )
    )
  );
});

describe('PostListFilter — 조건 N개 적용 중 카운트', () => {
  it('옛 공유 링크의 레거시 필터(?filter=excludeBots)는 카운트에 안 잡히고, 초기화를 눌러도 URL이 그대로다', async () => {
    const user = userEvent.setup();

    renderSearch('/?filter=excludeBots');

    const resetButton = await screen.findByRole('button', { name: TEXTS.buttons.reset });

    expect(screen.queryByText(/조건 \d+개 적용 중/)).not.toBeInTheDocument();
    expect(resetButton).not.toBeDisabled();

    await user.click(resetButton);

    expect(screen.getByTestId('location-search')).toHaveTextContent('?filter=excludeBots');
  });

  it('@카테고리만 있는 검색어는 카운트 1로 잡힌다 (카테고리+키워드 이중집계 안 됨)', async () => {
    renderSearch('/?q=%40%EB%B0%B1%EC%97%94%EB%93%9C');

    await waitFor(() =>
      expect(screen.getByText(TEXTS.post.search.appliedCount(1))).toBeInTheDocument()
    );
  });

  // SCOPE_FILTERS에 키가 빠지면 이 칩만 켠 상태에서 카운트가 안 뜨고 초기화도 early return한다
  it('"좋아요한" 칩은 카운트에 잡히고, 초기화하면 URL에서 빠진다', async () => {
    signIn();
    const user = userEvent.setup();

    renderSearch('/');

    await user.click(screen.getByRole('button', { name: TEXTS.buttons.likedOnly }));

    await waitFor(() =>
      expect(screen.getByTestId('location-search')).toHaveTextContent('filter=isLiked')
    );
    expect(screen.getByText(TEXTS.post.search.appliedCount(1))).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: TEXTS.buttons.reset }));

    await waitFor(() =>
      expect(screen.getByTestId('location-search')).not.toHaveTextContent('isLiked')
    );
  });

  it('봇 글 숨기기는 localStorage 개인 설정이라 켜도 카운트가 오르지 않는다', async () => {
    const user = userEvent.setup();

    renderSearch('/');

    expect(screen.queryByText(/조건 \d+개 적용 중/)).not.toBeInTheDocument();

    await user.click(screen.getByLabelText(TEXTS.buttons.hideBots));

    await waitFor(() => expect(useHideBotsStore.getState().hideBots).toBe(true));
    expect(screen.queryByText(/조건 \d+개 적용 중/)).not.toBeInTheDocument();
  });
});

// 켜짐을 색으로만 보여 주면 화면 읽기 프로그램 사용자는 지금 무엇이 걸려 있는지 알 수 없다.
describe('PostListFilter — 칩 켜짐 상태 전달', () => {
  it('범위 칩을 켜면 눌림 상태가 된다', async () => {
    signIn();
    const user = userEvent.setup();

    renderSearch('/');

    await user.click(screen.getByRole('button', { name: TEXTS.buttons.likedOnly, pressed: false }));

    expect(
      await screen.findByRole('button', { name: TEXTS.buttons.likedOnly, pressed: true })
    ).toBeInTheDocument();
  });

  // 로그인해야 뜻이 있는 조건이라, 로그아웃 상태에서는 켜지 않고 로그인 창을 띄운다(usePostListFilter.test.tsx)
  it('로그아웃 상태에서 범위 칩을 눌러도 눌림 상태가 되지 않고 주소가 그대로다', async () => {
    const user = userEvent.setup();

    renderSearch('/');

    await user.click(screen.getByRole('button', { name: TEXTS.buttons.likedOnly, pressed: false }));

    expect(
      screen.getByRole('button', { name: TEXTS.buttons.likedOnly, pressed: false })
    ).toBeInTheDocument();
    expect(screen.getByTestId('location-search')).toHaveTextContent('');
    expect(screen.queryByText(/조건 \d+개 적용 중/)).not.toBeInTheDocument();
  });

  it('켜진 범위 칩을 끄면 눌림 상태가 풀린다', async () => {
    const user = userEvent.setup();

    renderSearch('/?filter=isLiked');

    await user.click(screen.getByRole('button', { name: TEXTS.buttons.likedOnly, pressed: true }));

    expect(
      await screen.findByRole('button', { name: TEXTS.buttons.likedOnly, pressed: false })
    ).toBeInTheDocument();
  });

  it('카테고리 칩도 눌림 상태를 전달한다', async () => {
    const user = userEvent.setup();

    renderSearch('/');

    await user.click(await screen.findByRole('button', { name: '@백엔드', pressed: false }));

    expect(
      await screen.findByRole('button', { name: '@백엔드', pressed: true })
    ).toBeInTheDocument();
  });
});

describe('PostListFilter — 외부 변경 동기화', () => {
  it('뒤로가기로 URL의 범위 필터가 바뀌면 칩도 따라간다', async () => {
    const user = userEvent.setup();

    renderSearch('/?filter=isBookmarked', '/');

    const chip = screen.getByRole('button', { name: TEXTS.buttons.bookmarkOnly });

    expect(chip).not.toHaveClass('bg-bg-warning-solid');

    await user.click(screen.getByRole('button', { name: 'test-back' }));

    await waitFor(() => expect(chip).toHaveClass('bg-bg-warning-solid'));
  });

  it('뒤로가기로 URL의 @카테고리가 바뀌면 카테고리 칩도 따라간다', async () => {
    const user = userEvent.setup();

    renderSearch('/?q=%40%EB%B0%B1%EC%97%94%EB%93%9C', '/');

    const chip = await screen.findByRole('button', { name: '@백엔드' });

    expect(chip).not.toHaveClass('bg-bg-brand-solid');

    await user.click(screen.getByRole('button', { name: 'test-back' }));

    await waitFor(() => expect(chip).toHaveClass('bg-bg-brand-solid'));
  });

  it('봇 글 숨기기 설정이 바깥에서 바뀌면 스위치도 따라간다', async () => {
    renderSearch('/');

    const toggle = screen.getByLabelText(TEXTS.buttons.hideBots);

    expect(toggle).not.toBeChecked();

    act(() => {
      useHideBotsStore.setState({ hideBots: true });
    });

    await waitFor(() => expect(toggle).toBeChecked());
  });
});
