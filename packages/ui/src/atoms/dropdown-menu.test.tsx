import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithUiTexts } from '#test/render';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@baechan/ui/atoms/dropdown-menu';

// 들여쓰기는 data-inset 속성이 있는지로 걸린다(dropdown-menu.tokens.json의 data-[inset]) - 값이 "false"여도 속성이 있으면
// 들여 쓴다. 그래서 끈 항목에는 속성 자체가 없어야 한다
function renderMenu(inset: boolean) {
  renderWithUiTexts(
    <DropdownMenu open>
      <DropdownMenuTrigger>menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel inset={inset}>label</DropdownMenuLabel>
        <DropdownMenuItem inset={inset}>item</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger inset={inset}>sub</DropdownMenuSubTrigger>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe('DropdownMenu의 inset', () => {
  it.each(['label', 'item', 'sub'])('false면 %s을 들여 쓰지 않는다', (text) => {
    renderMenu(false);

    expect(screen.getByText(text)).not.toHaveAttribute('data-inset');
  });

  it.each(['label', 'item', 'sub'])('true면 %s을 들여 쓴다', (text) => {
    renderMenu(true);

    expect(screen.getByText(text)).toHaveAttribute('data-inset');
  });
});
