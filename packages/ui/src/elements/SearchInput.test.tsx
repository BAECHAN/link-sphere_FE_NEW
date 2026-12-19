import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SearchInput } from '@baechan/ui/elements/SearchInput';
import { renderWithUiTexts } from '#test/render';

describe('SearchInput', () => {
  it('모양을 안 고르면 테두리 없이 옅은 회색으로 채운다', () => {
    renderWithUiTexts(<SearchInput aria-label="검색" />);

    expect(screen.getByRole('textbox')).toHaveClass('border-none', 'bg-bg-neutral-muted/50');
  });

  it('outline은 흰 바탕에 테두리를 두르고 filled의 덧칠을 남기지 않는다', () => {
    renderWithUiTexts(<SearchInput aria-label="검색" variant="outline" />);

    const input = screen.getByRole('textbox');

    expect(input).toHaveClass('border', 'border-stroke-neutral-weak', 'bg-bg-layer-default');
    expect(input).not.toHaveClass('border-none');
    expect(input).not.toHaveClass('bg-bg-neutral-muted/50');
    expect(input).not.toHaveAttribute('variant');
  });

  it('className으로 outline의 바탕을 바꾼다', () => {
    renderWithUiTexts(
      <SearchInput aria-label="검색" variant="outline" className="bg-bg-neutral-weak" />
    );

    const input = screen.getByRole('textbox');

    expect(input).toHaveClass('bg-bg-neutral-weak');
    expect(input).not.toHaveClass('bg-bg-layer-default');
  });
});
