import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Button } from '@baechan/ui/atoms/button';
import { AsyncBoundary } from '@/shared/ui/elements/AsyncBoundary';

// 끝나지 않는 요청 - 불러오는 중인 모습을 본다
const neverResolve = new Promise<never>(() => {});

function AlwaysLoading(): never {
  throw neverResolve;
}

// 그리는 중에 오류를 내는 부품 - 실패한 모습을 본다
function AlwaysError(): never {
  throw new Error('목록 조회 실패');
}

// 다 불러온 부품
function SuccessContent() {
  return (
    <div className="p-4 rounded-lg bg-bg-positive-weak text-fg-positive-contrast">
      목록을 모두 불러왔어요.
    </div>
  );
}

const meta = {
  title: 'Shared/UI/Elements/AsyncBoundary',
  component: AsyncBoundary,
  decorators: [
    (Story) => (
      <div className="min-h-[200px] w-full border border-dashed border-fg-neutral-muted rounded-lg p-4">
        <Story />
      </div>
    ),
  ],
  args: {
    children: <></>,
  },
} satisfies Meta<typeof AsyncBoundary>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <AsyncBoundary>
      <SuccessContent />
    </AsyncBoundary>
  ),
};

export const Loading: Story = {
  render: () => (
    <AsyncBoundary loadingFallback={<p className="text-fg-neutral-muted">불러오고 있어요</p>}>
      <AlwaysLoading />
    </AsyncBoundary>
  ),
};

export const LoadingDefault: Story = {
  render: () => (
    <AsyncBoundary>
      <AlwaysLoading />
    </AsyncBoundary>
  ),
};

export const ErrorState: Story = {
  render: () => (
    <AsyncBoundary>
      <AlwaysError />
    </AsyncBoundary>
  ),
};

export const CustomErrorFallback: Story = {
  render: () => (
    <AsyncBoundary
      errorFallback={({ resetErrorBoundary }) => (
        // destructive/10 틴트 배경 위에서는 text-fg-critical가 4:1로 WCAG AA
        // (4.5:1) 미달이었다(2026-09-16 a11y 게이트 실측) - 틴트를 걷어내고
        // 일반 배경 위 테두리로 바꾸니 4.76:1로 통과한다(직접 계산 확인).
        <div className="p-4 rounded-lg border">
          <p className="text-fg-critical font-medium">목록을 불러오지 못했어요.</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={resetErrorBoundary}>
            다시 시도
          </Button>
        </div>
      )}
    >
      <AlwaysError />
    </AsyncBoundary>
  ),
};

// '개발' 폴더만 불러오지 못하는 목록
function FolderPosts({ folder }: { folder: string }) {
  if (folder === '개발') {
    throw new Error('목록 조회 실패');
  }

  return <p>{folder} 폴더의 글을 모두 불러왔어요.</p>;
}

function ResetKeysDemo() {
  const [folder, setFolder] = useState('개발');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {['개발', '디자인'].map((name) => (
          <Button
            key={name}
            variant={name === folder ? 'default' : 'outline'}
            size="sm"
            aria-pressed={name === folder}
            onClick={() => setFolder(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <AsyncBoundary
        resetKeys={[folder]}
        errorFallback={() => <p className="text-fg-critical">글을 불러오지 못했어요.</p>}
      >
        <FolderPosts folder={folder} />
      </AsyncBoundary>
    </div>
  );
}

export const ResetKeys: Story = {
  render: () => <ResetKeysDemo />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('글을 불러오지 못했어요.')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: '디자인' }));
    await expect(await canvas.findByText(/디자인 폴더의 글을/)).toBeInTheDocument();
    await expect(canvas.queryByText('글을 불러오지 못했어요.')).toBeNull();
  },
};
