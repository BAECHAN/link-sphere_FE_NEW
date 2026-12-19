import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Callout } from '@baechan/ui/elements/Callout';

const TONED = ['informative', 'positive', 'warning', 'critical'] as const;

/** 상자의 바탕·테두리 색 클래스만 남긴다 */
function boxColors(box: HTMLElement) {
  return box.className.split(' ').filter((name) => /^(bg-bg|border-stroke)/.test(name));
}

function iconOf(box: HTMLElement) {
  return box.querySelector('[aria-hidden="true"]');
}

describe('Callout', () => {
  it('뜻을 안 주면 무채색 상자에 아이콘이 있다', () => {
    render(<Callout data-testid="box">안내</Callout>);

    const box = screen.getByTestId('box');

    expect(boxColors(box)).toEqual(['bg-bg-neutral-weak', 'border-stroke-neutral-weak']);
    expect(iconOf(box)?.querySelector('svg')).not.toBeNull();
  });

  it.each(TONED)('%s: 옅은 뜻 바탕과 선, 뜻 색 아이콘이고 글자는 본문색이다', (variant) => {
    render(
      <Callout data-testid="box" variant={variant}>
        안내
      </Callout>
    );

    const box = screen.getByTestId('box');

    expect(boxColors(box)).toEqual([`bg-bg-${variant}-weak`, `border-stroke-${variant}-solid/35`]);
    expect(box).toHaveClass('text-fg-neutral');
    expect(iconOf(box)).toHaveClass(`text-fg-${variant}`);
  });

  it('icon에 null을 주면 아이콘을 그리지 않는다', () => {
    render(
      <Callout data-testid="box" icon={null}>
        안내
      </Callout>
    );

    expect(iconOf(screen.getByTestId('box'))).toBeNull();
  });

  it('제목·설명·버튼을 차례로 그리고, 제목 요소를 넘기면 목차에 들어간다', () => {
    render(
      <Callout title={<h2>제목</h2>} action={<button type="button">다시 보내기</button>}>
        설명
      </Callout>
    );

    const heading = screen.getByRole('heading', { level: 2, name: '제목' });
    const description = screen.getByText('설명');
    const action = screen.getByRole('button', { name: '다시 보내기' });

    expect(heading.compareDocumentPosition(description)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(description.compareDocumentPosition(action)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('역할을 달지 않고, 넘긴 role은 상자에 붙는다', () => {
    const { rerender } = render(<Callout data-testid="box">안내</Callout>);

    expect(screen.getByTestId('box')).not.toHaveAttribute('role');

    rerender(
      <Callout data-testid="box" role="status">
        안내
      </Callout>
    );

    expect(screen.getByRole('status')).toBe(screen.getByTestId('box'));
  });
});
