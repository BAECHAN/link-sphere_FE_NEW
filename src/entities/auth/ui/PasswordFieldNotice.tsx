import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { TEXTS } from '@/shared/config/texts';

export interface PasswordFieldNoticeProps {
  /** 비밀번호 칸의 aria-describedby가 가리키는 id. message를 그리는 칸에서만 넘긴다 */
  id?: string;
  /** 고쳐야 하는 이유(빨강). 새 비밀번호 칸은 PasswordRequirementList·PasswordConfirmMessage가 대신 그린다 */
  message?: string;
  /** Caps Lock이 켜져 있다는 안내(회색)를 보여줄지 */
  isCapsLockOn: boolean;
}

/**
 * 비밀번호 칸 아래 안내. Caps Lock은 대문자가 맞는 비밀번호일 수 있어 오류 색을 쓰지 않는다. 비어 있어도 항상 렌더하는
 * 이유는 PasswordRequirementList의 문구 줄과 같다.
 */
export function PasswordFieldNotice({ id, message, isCapsLockOn }: PasswordFieldNoticeProps) {
  return (
    <div
      id={id}
      aria-live="polite"
      className="flex flex-col gap-1 pl-0.5 text-sm font-medium empty:sr-only"
    >
      {message && (
        <p className="text-fg-critical">
          <SentenceText>{message}</SentenceText>
        </p>
      )}
      {isCapsLockOn && <p className="text-fg-neutral-muted">{TEXTS.auth.password.capsLockOn}</p>}
    </div>
  );
}
