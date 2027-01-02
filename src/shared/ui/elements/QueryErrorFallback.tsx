import type { FallbackProps } from 'react-error-boundary';
import { RotateCw } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { Spinner } from '@baechan/ui/atoms/spinner';
import { TEXTS } from '@/shared/config/texts';
import { useFailedQueryRecovery } from '@/shared/hooks/useFailedQueryRecovery';

interface QueryErrorFallbackProps {
  /** 에러 경계가 잡은 오류. 이 오류로 실패한 조회를 찾아 다시 받는다 */
  error: unknown;
  /** 에러 화면을 풀고 내용을 다시 그리는 함수. 데이터를 받은 뒤에 부른다 */
  resetErrorBoundary: FallbackProps['resetErrorBoundary'];
  /** 무엇을 불러오지 못했는지 알리는 첫 줄 */
  message: string;
}

/** 첫 조회에 실패한 자리에 안내를 보이고, 서버가 살아나면 스스로 화면을 연다 */
export function QueryErrorFallback({
  error,
  resetErrorBoundary,
  message,
}: QueryErrorFallbackProps) {
  const { status, retry } = useFailedQueryRecovery(error, resetErrorBoundary);

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
      <p className="text-fg-neutral">{message}</p>

      {status !== 'unavailable' && (
        <>
          <p role="status" className="flex items-center gap-2 text-sm text-fg-neutral-muted">
            {status === 'recovering' ? (
              <>
                {/* 옆의 글이 같은 뜻을 읽어 주므로 "로딩 중"을 또 읽지 않게 숨긴다 */}
                <Spinner role="presentation" aria-hidden="true" aria-label={undefined} />
                {TEXTS.messages.info.reconnecting}
              </>
            ) : (
              TEXTS.messages.error.retryLater
            )}
          </p>

          {/* 다시 받는 중에 눌러도 요청은 하나라 비활성으로 만들지 않는다 */}
          <Button type="button" variant="outline" size="sm" onClick={() => void retry()}>
            <RotateCw aria-hidden="true" />
            {TEXTS.buttons.retry}
          </Button>
        </>
      )}
    </div>
  );
}
