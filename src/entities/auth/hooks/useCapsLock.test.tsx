import { describe, it, expect } from 'vitest';
import { createEvent, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '@/test/utils';
import { useCapsLock } from '@/entities/auth/hooks/useCapsLock';

function Harness() {
  const { capsLockField, getInputProps } = useCapsLock();

  return (
    <>
      <input aria-label="field" {...getInputProps('password')} />
      <output>{capsLockField === 'password' ? 'on' : 'off'}</output>
    </>
  );
}

const input = () => screen.getByLabelText('field');
const status = () => screen.getByRole('status').textContent;

describe('useCapsLock', () => {
  it('켜진 채로 치면 켜짐, 끄고 치면 꺼짐이다', async () => {
    const user = userEvent.setup();

    render(<Harness />);
    await user.click(input());
    expect(status()).toBe('off');

    await user.keyboard('{CapsLock}a');
    expect(status()).toBe('on');

    await user.keyboard('{CapsLock}a');
    expect(status()).toBe('off');
  });

  // 벗어날 때 지우면 제출 버튼이 움직여 클릭이 빗나간다(e2e/login.spec.ts)
  it('칸을 벗어나도 마지막으로 읽은 값을 유지한다', async () => {
    const user = userEvent.setup();

    render(<Harness />);
    await user.click(input());
    await user.keyboard('{CapsLock}a');
    await user.tab();

    expect(status()).toBe('on');
  });

  // Mac의 Chrome·Safari는 켤 때 keydown만, 끌 때 keyup만 보낸다. 끈 것을 놓치면 확인하려고 친 글자가 비밀번호에 섞인다
  it('글자를 치지 않아도 Caps Lock을 끄는 순간 꺼짐이다', () => {
    render(<Harness />);

    fireEvent.keyDown(input(), { key: 'CapsLock', modifierCapsLock: true });
    expect(status()).toBe('on');

    fireEvent.keyUp(input(), { key: 'CapsLock', modifierCapsLock: false });
    expect(status()).toBe('off');
  });

  // 자동 완성이 보내는 키 이벤트는 KeyboardEvent가 아니라 getModifierState가 없다
  it('getModifierState가 없는 키 이벤트가 와도 멈추지 않는다', () => {
    render(<Harness />);

    const event = createEvent('keydown', input(), { bubbles: true }, { EventType: 'Event' });

    expect('getModifierState' in event).toBe(false);
    fireEvent(input(), event);
    expect(status()).toBe('off');
  });
});
