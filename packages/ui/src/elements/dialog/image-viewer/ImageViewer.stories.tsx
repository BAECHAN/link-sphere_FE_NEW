import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import {
  ImageViewer,
  type ImageViewerImage,
} from '@baechan/ui/elements/dialog/image-viewer/ImageViewer';
import { Button } from '@baechan/ui/atoms/button';

// 바깥 주소 대신 그림을 직접 넣는다 - 문서와 테스트가 다른 사이트의 상태에 흔들리지 않는다
const LANDSCAPE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675"><rect width="1200" height="675" fill="#c7d2fe"/><circle cx="600" cy="337" r="200" fill="#4f46e5"/></svg>'
)}`;
const PORTRAIT = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1600" width="900" height="1600"><rect width="900" height="1600" fill="#bbf7d0"/><circle cx="450" cy="800" r="200" fill="#15803d"/></svg>'
)}`;
const SQUARE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000"><rect width="1000" height="1000" fill="#fde68a"/><circle cx="500" cy="500" r="200" fill="#b45309"/></svg>'
)}`;

const meta = {
  title: 'Shared/UI/Elements/Dialog/ImageViewer',
  component: ImageViewer,
  tags: ['ready'],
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

// 열어서 두 번 누르거나 ctrl+휠(트랙패드 핀치)로 확대하고, 끌어서 옮겨 본다. 터치는 두 손가락으로 벌린다
export const Landscape: Story = {
  render: () => (
    <ControlledViewer
      images={[
        {
          src: LANDSCAPE,
          alt: '가로로 긴 그림',
        },
      ]}
      openLabel="가로로 긴 이미지 보기"
    />
  ),
};

export const Portrait: Story = {
  render: () => (
    <ControlledViewer
      images={[
        {
          src: PORTRAIT,
          alt: '세로로 긴 그림',
        },
      ]}
      openLabel="세로로 긴 이미지 보기"
    />
  ),
};

// 여러 장 - 이전/다음 버튼과 좌우 화살표 키로 넘긴다. 순서는 쓰는 쪽의 상태다
export const Gallery: Story = {
  render: () => (
    <ControlledViewer
      images={[
        {
          src: LANDSCAPE,
          alt: '가로로 긴 그림',
        },
        {
          src: PORTRAIT,
          alt: '세로로 긴 그림',
        },
        {
          src: SQUARE,
          alt: '정사각형 그림',
        },
      ]}
      openLabel="여러 장 보기"
    />
  ),
};
