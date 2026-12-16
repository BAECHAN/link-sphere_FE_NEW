import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ImageAttachmentPreviews } from '@baechan/ui/elements/ImageAttachmentPreviews';

// 바깥 주소 대신 그림을 직접 넣는다 - 문서와 테스트가 다른 사이트의 상태에 흔들리지 않는다
const IMAGES = [
  `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#c7d2fe"/><circle cx="100" cy="100" r="50" fill="#4f46e5"/></svg>'
  )}`,
  `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#bbf7d0"/><circle cx="100" cy="100" r="50" fill="#15803d"/></svg>'
  )}`,
];

const meta = {
  title: 'Shared/UI/Elements/ImageAttachmentPreviews',
  component: ImageAttachmentPreviews,
  tags: ['experimental'],
  args: {
    previewUrls: IMAGES,
    onRemove: () => {},
  },
} satisfies Meta<typeof ImageAttachmentPreviews>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const WithPreviews: Story = {};

function RemovablePreviews() {
  const [urls, setUrls] = useState(IMAGES);

  return (
    <ImageAttachmentPreviews
      previewUrls={urls}
      onRemove={(index) => setUrls((prev) => prev.filter((_, i) => i !== index))}
    />
  );
}

export const Interactive: Story = {
  render: () => <RemovablePreviews />,
};

export const Uploading: Story = {
  args: { statuses: [undefined, 'uploading'] },
};

export const Rejected: Story = {
  args: { statuses: [undefined, 'rejected'] },
};
