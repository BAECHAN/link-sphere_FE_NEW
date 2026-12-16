import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Textarea } from '@baechan/ui/atoms/textarea';
import { DropTargetOverlay } from '@baechan/ui/elements/DropTargetOverlay';

const noop = () => {};

const meta = {
  title: 'Shared/UI/Elements/DropTargetOverlay',
  component: DropTargetOverlay,
  tags: ['experimental'],
  args: {
    onDrop: noop,
    onDragOver: noop,
    onDragEnter: noop,
    onDragLeave: noop,
  },
} satisfies Meta<typeof DropTargetOverlay>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="relative h-40 w-full rounded-md border">
        <Story />
      </div>
    ),
  ],
};

// 파일을 끌고 들어오면 덮개를 그리고, 나가거나 놓으면 치운다
function WithTextareaStory() {
  const [isDragging, setIsDragging] = useState(false);
  const [fileNames, setFileNames] = useState<string[]>([]);

  return (
    <div className="space-y-2">
      <div
        className="relative"
        onDragEnter={(event) => {
          if (event.dataTransfer.types.includes('Files')) {
            setIsDragging(true);
          }
        }}
      >
        <Textarea aria-label="본문" placeholder="이미지 파일을 여기로 끌어 와요" />
        {isDragging && (
          <DropTargetOverlay
            onDragEnter={(event) => event.preventDefault()}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              setFileNames(Array.from(event.dataTransfer.files, ({ name }) => name));
            }}
          />
        )}
      </div>
      <p className="text-sm text-fg-neutral-muted">
        {fileNames.length > 0 ? `놓은 파일: ${fileNames.join(', ')}` : '아직 놓은 파일이 없어요.'}
      </p>
    </div>
  );
}

export const WithTextarea: Story = {
  render: () => <WithTextareaStory />,
};
