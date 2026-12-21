import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUiTexts } from '#test/render';
import { Popover, PopoverContent, PopoverTrigger } from '@baechan/ui/atoms/popover';

/** 내용이 떠 있는 동안 바깥을 덮는 칸. 이름도 역할도 없어 모양으로 찾는다 */
function getOutside() {
  const outside = document.querySelector('body > [aria-hidden="true"].fixed');

  if (!outside) {
    throw new Error('바깥을 덮는 칸이 없습니다');
  }

  return outside;
}

function renderPopover() {
  renderWithUiTexts(
    <Popover>
      <PopoverTrigger>열기</PopoverTrigger>
      <PopoverContent aria-label="보기 설정">
        <button type="button">안쪽 버튼</button>
      </PopoverContent>
    </Popover>
  );
}

describe('Popover', () => {
  it('버튼을 누르면 열리고 안쪽 첫 요소로 초점이 간다', async () => {
    renderPopover();
    expect(screen.queryByRole('dialog')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: '열기' }));

    expect(screen.getByRole('dialog', { name: '보기 설정' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '안쪽 버튼' })).toHaveFocus();
  });

  it('Esc를 누르면 닫히고 초점이 버튼으로 돌아온다', async () => {
    renderPopover();
    const trigger = screen.getByRole('button', { name: '열기' });

    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('바깥을 누르면 닫히고 초점이 버튼으로 돌아온다', async () => {
    renderPopover();
    const trigger = screen.getByRole('button', { name: '열기' });

    await userEvent.click(trigger);
    await userEvent.click(getOutside());

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('버튼을 두 번 연달아 눌러 둘째 클릭이 바깥에 떨어져도 열려 있다', async () => {
    renderPopover();

    await userEvent.click(screen.getByRole('button', { name: '열기' }));
    fireEvent.click(getOutside(), { detail: 2 });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('열림 상태를 쓰는 쪽이 가지면 바깥을 눌러도 알리기만 한다', async () => {
    const onOpenChange = vi.fn();

    renderWithUiTexts(
      <Popover open onOpenChange={onOpenChange}>
        <PopoverTrigger>열기</PopoverTrigger>
        <PopoverContent aria-label="보기 설정">내용</PopoverContent>
      </Popover>
    );

    await userEvent.click(getOutside());

    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
