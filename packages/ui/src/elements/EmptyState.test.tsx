import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EmptyState } from '@baechan/ui/elements/EmptyState';

describe('EmptyState', () => {
  it('안내 글만 주면 상자 하나에 글이 바로 들어간다', () => {
    const { container } = render(<EmptyState className="border">비었어요</EmptyState>);

    expect(container.children).toHaveLength(1);

    const box = container.firstElementChild;

    // 자리를 더하기 전과 같은 구조여야 기존 사용처의 글자 크기와 배치가 그대로다
    expect(box?.innerHTML).toBe('비었어요');
    expect(box).toHaveClass('text-center', 'text-fg-neutral-muted', 'py-8', 'border');
  });

  it('아이콘·제목·안내 글·버튼을 차례로 그리고, 제목 요소를 넘기면 목차에 들어간다', () => {
    render(
      <EmptyState
        icon={<svg data-testid="icon" />}
        title={<h2>제목</h2>}
        action={<button type="button">로그인</button>}
      >
        안내 글
      </EmptyState>
    );

    const order = [
      screen.getByTestId('icon'),
      screen.getByRole('heading', { level: 2, name: '제목' }),
      screen.getByText('안내 글'),
      screen.getByRole('button', { name: '로그인' }),
    ];

    order.slice(1).forEach((element, index) => {
      expect(order[index]?.compareDocumentPosition(element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
  });

  it('아이콘은 화면 낭독기가 읽지 않는다', () => {
    render(<EmptyState icon={<svg role="img" aria-label="자물쇠" />}>안내 글</EmptyState>);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { hidden: true })).toBeInTheDocument();
  });

  it.each([
    ['icon', { icon: <svg data-testid="slot" /> }],
    ['title', { title: <span data-testid="slot" /> }],
    ['action', { action: <button type="button" data-testid="slot" /> }],
  ])('%s만 줘도 안내 글과 함께 그린다', (_name, slot) => {
    render(<EmptyState {...slot}>안내 글</EmptyState>);

    expect(screen.getByTestId('slot')).toBeInTheDocument();
    expect(screen.getByText('안내 글')).toBeInTheDocument();
  });
});
