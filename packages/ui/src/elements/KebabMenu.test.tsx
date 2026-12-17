import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUiTexts } from '#test/render';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';

describe('KebabMenu의 클래스 자리', () => {
  it('className은 ⋮ 버튼에, contentClassName은 펼쳐지는 메뉴에 붙는다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <KebabMenu aria-label="글 메뉴 열기" className="on-button" contentClassName="on-menu">
        <DropdownMenuItem>수정</DropdownMenuItem>
      </KebabMenu>
    );

    const button = screen.getByRole('button', { name: '글 메뉴 열기' });

    expect(button).toHaveClass('on-button');
    expect(button).not.toHaveClass('on-menu');

    await user.click(button);

    const menu = screen.getByRole('menu');

    expect(menu).toHaveClass('on-menu');
    expect(menu).not.toHaveClass('on-button');
  });
});
