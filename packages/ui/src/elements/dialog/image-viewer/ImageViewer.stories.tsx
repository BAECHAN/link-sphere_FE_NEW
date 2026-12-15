import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import {
  ImageViewer,
  type ImageViewerImage,
} from '@baechan/ui/elements/dialog/image-viewer/ImageViewer';
import { Button } from '@baechan/ui/atoms/button';

const meta = {
  title: 'Shared/UI/Elements/Dialog/ImageViewer',
  component: ImageViewer,
  tags: ['autodocs', 'experimental'],
  args: {
    open: false,
    images: [],
    currentIndex: 0,
    onClose: () => {},
    onNext: () => {},
    onPrev: () => {},
  },
} satisfies Meta<typeof ImageViewer>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

// 열림과 지금 보는 순서를 쓰는 쪽이 쥔다 - ImageViewer는 속성만 받는다
function ControlledViewer({
  images,
  openLabel,
}: {
  images: ImageViewerImage[];
  openLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      <ImageViewer
        open={open}
        onClose={() => setOpen(false)}
        images={images}
        currentIndex={currentIndex}
        onNext={() => setCurrentIndex((index) => Math.min(index + 1, images.length - 1))}
        onPrev={() => setCurrentIndex((index) => Math.max(index - 1, 0))}
      />
      <Button
        variant="outline"
        onClick={() => {
          setCurrentIndex(0);
          setOpen(true);
        }}
      >
        {openLabel}
      </Button>
    </div>
  );
}

export const Landscape: Story = {
  render: () => (
    <ControlledViewer
      images={[
        {
          src: 'https://picsum.photos/seed/link-sphere-landscape/1200/675',
          alt: '가로형 샘플 이미지',
        },
      ]}
      openLabel="가로형 이미지 확대"
    />
  ),
};

export const Portrait: Story = {
  render: () => (
    <ControlledViewer
      images={[
        {
          src: 'https://picsum.photos/seed/link-sphere-portrait/900/1600',
          alt: '세로형 샘플 이미지(긴 스크린샷)',
        },
      ]}
      openLabel="세로형 이미지 확대 (긴 스크린샷)"
    />
  ),
};

/**
 * 여러 장 - 이전/다음 버튼과 좌우 화살표 키로 넘긴다. 순서는 쓰는 쪽의 상태다.
 */
export const Gallery: Story = {
  render: () => (
    <ControlledViewer
      images={[
        {
          src: 'https://picsum.photos/seed/link-sphere-landscape/1200/675.jpg',
          alt: '가로형 샘플 이미지',
        },
        {
          src: 'https://picsum.photos/seed/link-sphere-portrait/900/1600.jpg',
          alt: '세로형 샘플 이미지',
        },
        {
          src: 'https://picsum.photos/seed/link-sphere-square/1000/1000.jpg',
          alt: '정사각형 샘플 이미지',
        },
      ]}
      openLabel="여러 장 확대"
    />
  ),
};
