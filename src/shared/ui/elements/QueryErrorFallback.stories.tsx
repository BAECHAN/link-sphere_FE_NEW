import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
// eslint-disable-next-line custom-query-rules/no-direct-query-import -- 실패한 조회가 있어야 그려지는 부품이라 스토리 안에서만 쓰는 가짜 조회를 만든다
import { QueryClient, QueryClientProvider, useSuspenseQuery } from '@tanstack/react-query';
import { expect } from 'storybook/test';
import { ApiError, NetworkError } from '@/shared/types/common.type';
import { AsyncBoundary } from '@/shared/ui/elements/AsyncBoundary';
import { QueryErrorFallback } from '@/shared/ui/elements/QueryErrorFallback';

function Posts({ queryFn }: { queryFn: () => Promise<string> }) {
  const { data } = useSuspenseQuery({ queryKey: ['story-posts'], queryFn, retry: false });

  return <p className="text-center">{data}</p>;
}

function FailedScreen({ error, failTimes = Infinity }: { error: Error; failTimes?: number }) {
  const [queryClient] = useState(() => new QueryClient());
  // 요청을 보내지 않고 failTimes번 실패한 뒤 성공하는 조회. 실패한 횟수가 남도록 에러 경계 밖에서 만든다 - 안쪽 부품은
  // 데이터를 받기 전까지 상태가 남지 않는다
  const [queryFn] = useState(() => {
    let attempts = 0;

    return async () => {
      attempts += 1;

      if (attempts <= failTimes) {
        throw error;
      }

      return '글을 모두 불러왔어요.';
    };
  });

  return (
    <QueryClientProvider client={queryClient}>
      <AsyncBoundary
        errorFallback={(props) => (
          <QueryErrorFallback {...props} message="글을 불러오지 못했어요." />
        )}
      >
        <Posts queryFn={queryFn} />
      </AsyncBoundary>
    </QueryClientProvider>
  );
}

const meta = {
  title: 'Shared/UI/Elements/QueryErrorFallback',
  component: QueryErrorFallback,
  args: {
    error: new NetworkError(),
    resetErrorBoundary: () => {},
    message: '글을 불러오지 못했어요.',
  },
} satisfies Meta<typeof QueryErrorFallback>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

/** 연결이 끊긴 실패 - 스스로 다시 시도하는 동안의 모습 */
export const Reconnecting: Story = {
  render: () => <FailedScreen error={new NetworkError()} />,
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('다시 연결하고 있어요.')).toBeInTheDocument();
  },
};

/** 요청 한도에 걸린 실패 - 스스로 다시 보내지 않는다 */
export const Stopped: Story = {
  render: () => (
    <FailedScreen
      error={
        new ApiError({
          status: 429,
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'too many requests',
          timestamp: '',
        })
      }
    />
  ),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('잠시 후 다시 시도해주세요.')).toBeInTheDocument();
  },
};

/** 한 번 실패한 뒤 살아난 서버 - 버튼을 누르면 내용이 열린다 */
export const Recovered: Story = {
  render: () => <FailedScreen error={new NetworkError()} failTimes={1} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: '다시 시도' }));
    await expect(await canvas.findByText('글을 모두 불러왔어요.')).toBeInTheDocument();
  },
};
