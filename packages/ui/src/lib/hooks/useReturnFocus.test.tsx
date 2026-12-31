import { useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUiTexts } from '#test/render';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@baechan/ui/atoms/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@baechan/ui/atoms/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@baechan/ui/atoms/dropdown-menu';

// 창을 닫으면 열기 직전에 초점이 있던 곳으로 돌아가는지 본다. 훅은 Dialog와 AlertDialog의 패널이 함께 쓰므로
// 같은 시험을 두 창에 돌린다. 트리거 부품 없이 open만 바꿔 여는 방식이 이 앱의 모든 창이다.

interface WindowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

function TestDialog({ open, onOpenChange, onCloseAutoFocus }: WindowProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <DialogTitle>title</DialogTitle>
        <DialogDescription>description</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}

function TestAlertDialog({ open, onOpenChange, onCloseAutoFocus }: WindowProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <AlertDialogTitle>title</AlertDialogTitle>
        <AlertDialogDescription>description</AlertDialogDescription>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const WINDOWS = [
  { name: 'Dialog', role: 'dialog', Window: TestDialog },
  { name: 'AlertDialog', role: 'alertdialog', Window: TestAlertDialog },
] as const;

// Radix는 창이 사라진 다음 틱(setTimeout 0)에 초점을 옮긴다(react-focus-scope 1.3.1 dist/index.mjs)
async function waitForCloseAutoFocus() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe.each(WINDOWS)('$name을 닫은 뒤의 초점', ({ role, Window }) => {
  function Harness({
    children,
    onCloseAutoFocus,
  }: {
    children: (open: () => void, isOpen: boolean) => ReactNode;
    onCloseAutoFocus?: (event: Event) => void;
  }) {
    const [open, setOpen] = useState(false);

    return (
      <>
        {children(() => setOpen(true), open)}
        <Window open={open} onOpenChange={setOpen} onCloseAutoFocus={onCloseAutoFocus} />
      </>
    );
  }

  async function closeWithEscape(user: ReturnType<typeof userEvent.setup>) {
    await screen.findByRole(role);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole(role)).not.toBeInTheDocument());
    await waitForCloseAutoFocus();
  }

  it('연 버튼으로 돌아간다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <Harness>
        {(open) => (
          <button type="button" onClick={open}>
            open
          </button>
        )}
      </Harness>
    );

    await user.click(screen.getByRole('button', { name: 'open' }));
    await closeWithEscape(user);

    expect(screen.getByRole('button', { name: 'open' })).toHaveFocus();
  });

  it('스크롤은 건드리지 않고 초점만 돌려준다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <Harness>
        {(open) => (
          <button type="button" onClick={open}>
            open
          </button>
        )}
      </Harness>
    );
    const opener = screen.getByRole('button', { name: 'open' });
    const focus = vi.spyOn(opener, 'focus');

    await user.click(opener);
    focus.mockClear();
    await closeWithEscape(user);

    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });

  it('메뉴 항목으로 열었으면 항목은 사라졌으니 메뉴를 연 버튼으로 돌아간다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <Harness>
        {(open) => (
          <DropdownMenu>
            <DropdownMenuTrigger>menu</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={open}>delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </Harness>
    );

    screen.getByRole('button', { name: 'menu' }).focus();
    await user.keyboard('{Enter}');
    await screen.findByRole('menuitem', { name: 'delete' });
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('menuitem')).not.toBeInTheDocument());
    await closeWithEscape(user);

    expect(screen.getByRole('button', { name: 'menu' })).toHaveFocus();
  });

  it('하위 메뉴 항목으로 열었으면 맨 처음 메뉴를 연 버튼으로 돌아간다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <Harness>
        {(open) => (
          <DropdownMenu>
            <DropdownMenuTrigger>menu</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>more</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onSelect={open}>delete</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </Harness>
    );

    screen.getByRole('button', { name: 'menu' }).focus();
    await user.keyboard('{Enter}');
    await screen.findByRole('menuitem', { name: 'more' });
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'delete' })).toHaveFocus());
    await user.keyboard('{Enter}');
    await closeWithEscape(user);

    expect(screen.getByRole('button', { name: 'menu' })).toHaveFocus();
  });

  it('창이 닫히며 다른 곳이 초점을 가져갔으면 뺏지 않는다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <Harness>
        {(open) => (
          <>
            <button type="button" onClick={open}>
              open
            </button>
            <input aria-label="next" />
          </>
        )}
      </Harness>
    );

    await user.click(screen.getByRole('button', { name: 'open' }));
    await screen.findByRole(role);
    act(() => {
      fireEvent.keyDown(screen.getByRole(role), { key: 'Escape' });
    });
    // 창은 사라졌고 Radix가 초점을 옮기기(다음 틱) 전이다 - 새 화면이 먼저 초점을 가져간 상태를 만든다
    expect(screen.queryByRole(role)).not.toBeInTheDocument();
    screen.getByRole('textbox', { name: 'next' }).focus();
    await waitForCloseAutoFocus();

    expect(screen.getByRole('textbox', { name: 'next' })).toHaveFocus();
  });

  it('쓰는 쪽이 onCloseAutoFocus에서 직접 정하면 그쪽을 따른다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <Harness
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          screen.getByRole('textbox', { name: 'mine' }).focus();
        }}
      >
        {(open) => (
          <>
            <button type="button" onClick={open}>
              open
            </button>
            <input aria-label="mine" />
          </>
        )}
      </Harness>
    );

    await user.click(screen.getByRole('button', { name: 'open' }));
    await closeWithEscape(user);

    expect(screen.getByRole('textbox', { name: 'mine' })).toHaveFocus();
  });

  it('연 버튼이 사라졌으면 초점을 옮기지 않고 오류도 나지 않는다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <Harness>
        {(open, isOpen) =>
          !isOpen && (
            <button type="button" onClick={open}>
              open
            </button>
          )
        }
      </Harness>
    );

    await user.click(screen.getByRole('button', { name: 'open' }));
    await closeWithEscape(user);

    expect(document.body).toHaveFocus();
  });
});

describe('열린 창을 다른 창으로 바꿔 열었을 때', () => {
  function SwitchHarness({ openerInWindow }: { openerInWindow: boolean }) {
    const [current, setCurrent] = useState<'first' | 'second' | null>(null);
    const switchButton = (
      <button type="button" onClick={() => setCurrent('second')}>
        switch
      </button>
    );

    return (
      <>
        <button type="button" onClick={() => setCurrent('first')}>
          open
        </button>
        <Dialog open={current === 'first'} onOpenChange={() => setCurrent(null)}>
          <DialogContent>
            <DialogTitle>first</DialogTitle>
            <DialogDescription>description</DialogDescription>
            {openerInWindow && switchButton}
          </DialogContent>
        </Dialog>
        {/* 창 위에 떠 있다가 누르면 사라지는 버튼(저장 안내 토스트) */}
        {!openerInWindow && current === 'first' && switchButton}
        <Dialog open={current === 'second'} onOpenChange={() => setCurrent(null)}>
          <DialogContent>
            <DialogTitle>second</DialogTitle>
            <DialogDescription>description</DialogDescription>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  it.each([
    { where: '앞 창 안의', openerInWindow: true },
    { where: '앞 창 위에 떠 있던', openerInWindow: false },
  ])('$where 버튼은 사라졌으니, 앞 창을 연 버튼으로 돌아간다', async ({ openerInWindow }) => {
    const user = userEvent.setup();

    renderWithUiTexts(<SwitchHarness openerInWindow={openerInWindow} />);

    await user.click(screen.getByRole('button', { name: 'open' }));
    await screen.findByRole('dialog', { name: 'first' });
    // 열린 직후의 클릭은 창이 무시한다(useOpenClickGuard)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, DOUBLE_CLICK_GUARD_MS));
    });
    act(() => {
      const switchButton = screen.getByText('switch');

      switchButton.focus();
      switchButton.click();
    });
    await screen.findByRole('dialog', { name: 'second' });
    await waitForCloseAutoFocus();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitForCloseAutoFocus();

    expect(screen.getByRole('button', { name: 'open' })).toHaveFocus();
  });
});

describe('DialogTrigger로 연 창', () => {
  it('열기 직전의 초점을 모르면 지금처럼 트리거로 돌아간다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(
      <Dialog>
        <DialogTrigger>trigger</DialogTrigger>
        <DialogContent>
          <DialogTitle>title</DialogTitle>
          <DialogDescription>description</DialogDescription>
        </DialogContent>
      </Dialog>
    );
    const trigger = screen.getByRole('button', { name: 'trigger' });

    // Safari는 마우스로 누른 버튼에 초점을 주지 않는다 - 초점 없이 click만 일어난 상태를 흉내 낸다
    act(() => trigger.click());
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitForCloseAutoFocus();

    expect(trigger).toHaveFocus();
  });
});
