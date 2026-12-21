import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FieldMessage } from '@baechan/ui/elements/FieldMessage';

const REASON = '폴더 이름은 15자까지 쓸 수 있어요.';

describe('FieldMessage', () => {
  it('입력칸의 aria-describedby로 이으면 그 입력칸의 설명으로 읽힌다', () => {
    render(
      <>
        <input aria-label="폴더 이름" aria-describedby="folder-name-error" />
        <FieldMessage id="folder-name-error" variant="error">
          {REASON}
        </FieldMessage>
      </>
    );

    expect(screen.getByRole('textbox', { name: '폴더 이름' })).toHaveAccessibleDescription(REASON);
  });

  it('종류와 크기에 따라 색과 글자 크기가 바뀐다', () => {
    const { rerender } = render(<FieldMessage>{REASON}</FieldMessage>);

    expect(screen.getByText(REASON)).toHaveClass('text-fg-neutral-muted', 'text-[0.875rem]');

    rerender(
      <FieldMessage variant="error" size="sm">
        {REASON}
      </FieldMessage>
    );

    expect(screen.getByText(REASON)).toHaveClass('text-fg-critical', 'text-[0.75rem]');
    expect(screen.getByText(REASON)).not.toHaveClass('text-fg-neutral-muted');
  });

  it('칠 때마다 읽지 않게 알림 역할을 주지 않는다', () => {
    render(<FieldMessage variant="error">{REASON}</FieldMessage>);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
