import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, AvatarImage, AvatarFallback } from '@baechan/ui/atoms/avatar';

// 바깥 주소 대신 그림을 직접 넣는다 - 문서와 테스트가 다른 사이트의 상태에 흔들리지 않는다
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#c7d2fe"/><circle cx="32" cy="25" r="11" fill="#4f46e5"/><path d="M10 64a22 22 0 0 1 44 0z" fill="#4f46e5"/></svg>'
)}`;

const meta = {
  title: 'Shared/UI/Atoms/Avatar',
  component: Avatar,
  tags: ['experimental'],
  argTypes: {
    className: { control: 'text' },
  },
} satisfies Meta<typeof Avatar>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage src={PHOTO} alt="홍길동" />
      <AvatarFallback>홍</AvatarFallback>
    </Avatar>
  ),
};

// 깨진 이미지는 없는 경로("/broken-image.jpg" 등) 대신 비어 있는 data URI로 만든다. 없는 경로는
// 개발 서버가 SPA 폴백으로 index.html을 돌려주고, 그 과정에서 앱 진입점(src/main.tsx)까지 변환되며
// 스토리와 무관한 의존성이 뒤늦게 최적화돼 Storybook 테스트가 리로드로 간헐 실패했다
// (docs/DESIGN-SYSTEM.md §10 "Storybook a11y CI 간헐 실패").
export const Fallback: Story = {
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage src="data:image/png;base64," alt="홍길동" />
      <AvatarFallback>홍</AvatarFallback>
    </Avatar>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      {['size-6', 'size-8', 'size-12', 'size-16'].map((size) => (
        <Avatar key={size} className={size}>
          <AvatarImage src={PHOTO} alt="홍길동" />
          <AvatarFallback>홍</AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
};
