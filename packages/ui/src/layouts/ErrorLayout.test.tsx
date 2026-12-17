import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUiTexts } from '#test/render';
import { ErrorLayout } from '@baechan/ui/layouts/ErrorLayout';

// 홈으로 가는 동작은 쓰는 쪽이 만들어 넘긴다 - 이 부품은 라우터를 모르므로 모두 라우터 없이 그린다.
// 페이지가 넘기는 링크(경로)는 각 페이지 테스트(NotFoundPage.test.tsx 등)가 본다.
describe('ErrorLayout 홈 동작', () => {
  it('homeAction으로 넘긴 링크를 그대로 그린다', () => {
    renderWithUiTexts(<ErrorLayout title="404" homeAction={<a href="/">홈으로</a>} />);

    expect(screen.getByRole('link', { name: '홈으로' })).toHaveAttribute('href', '/');
  });

  it('homeAction으로 넘긴 버튼의 동작이 그대로 실행된다', async () => {
    const onHomeClick = vi.fn();
    const user = userEvent.setup();

    renderWithUiTexts(
      <ErrorLayout
        title="500"
        homeAction={
          <button type="button" onClick={onHomeClick}>
            홈으로
          </button>
        }
      />
    );

    await user.click(screen.getByRole('button', { name: '홈으로' }));

    expect(onHomeClick).toHaveBeenCalledOnce();
  });

  it('homeAction이 없으면 링크도 버튼도 그리지 않는다', () => {
    renderWithUiTexts(<ErrorLayout title="오류" />);

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('ErrorLayout 이름표', () => {
  // 역할이 없는 요소의 aria-label은 읽히지 않는다(https://www.w3.org/TR/wai-aria-1.2/#namefromprohibited)
  it('문구 묶음 없이 그려지고, 역할 없는 요소에 이름표를 붙이지 않는다', () => {
    const { container } = render(<ErrorLayout title="오류">자세한 내용</ErrorLayout>);

    expect(container).toHaveTextContent('자세한 내용');
    expect(container.querySelector('[aria-label]')).toBeNull();
  });
});
