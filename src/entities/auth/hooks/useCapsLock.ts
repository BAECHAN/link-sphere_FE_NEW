import { useState, type KeyboardEvent } from 'react';

/**
 * Caps Lock이 켜진 채로 마지막에 친 비밀번호 칸의 이름을 알려 준다(꺼져 있으면 null). Caps Lock은 칸이 아니라 키보드의
 * 상태라 폼마다 하나만 둔다 - 칸마다 두면 안내가 여러 개 남고, 끈 뒤에도 앞 칸에는 켜졌다고 남는다.
 * 웹페이지는 키를 눌러야 상태를 알 수 있어, 칸을 누른 순간이 아니라 첫 키부터 안다.
 *
 * 칸을 벗어나도 지우지 않는다 - 마우스로 제출 버튼을 누르는 순간 안내가 사라지면 버튼이 움직여 클릭이 빗나간다
 * (docs/AUTH.md §8-G).
 */
export function useCapsLock() {
  const [capsLockField, setCapsLockField] = useState<string | null>(null);

  const getInputProps = (field: string) => {
    const readCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
      setCapsLockField(event.getModifierState('CapsLock') ? field : null);
    };

    // Mac의 Chrome·Safari는 Caps Lock을 켤 때 keydown만, 끌 때 keyup만 보낸다. 둘 다 읽어야 끄는 순간 안내가 사라진다
    // (https://iamkate.com/code/caps-lock)
    return { onKeyDown: readCapsLock, onKeyUp: readCapsLock };
  };

  return { capsLockField, getInputProps };
}

export type CapsLock = ReturnType<typeof useCapsLock>;
