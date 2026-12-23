import { useRef } from 'react';
import { useRequestEmailVerificationMutation } from '@/entities/auth/api/auth.queries';

/** MyAccountPage의 "인증 메일 다시 보내기" 버튼 전용. */
export function useResendEmailVerification(email: string) {
  const { mutate, isPending } = useRequestEmailVerificationMutation();

  const submittingRef = useRef(false);

  const handleResend = () => {
    // 버튼을 잠그는 isPending은 요청이 시작된 뒤에야 바뀐다 - 그 사이에 또 누른 것은 바로 바뀌는 값으로 막는다
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    mutate(
      { email },
      {
        onSettled: () => {
          submittingRef.current = false;
        },
      }
    );
  };

  return { handleResend, isPending };
}
