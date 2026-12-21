import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { GlobalImageViewer } from '@/shared/ui/elements/dialog/image-viewer/GlobalImageViewer';
import { MarkdownContent } from '@/shared/ui/elements/MarkdownContent';
import { NavigationService } from '@/shared/lib/router/navigation';
import { RouterEvents } from '@/shared/lib/router/router-events';

const meta = {
  title: 'Shared/UI/Elements/Dialog/ImageViewer/GlobalImageViewer',
  component: GlobalImageViewer,
  parameters: {
    // 문서 페이지에 스토리를 함께 그리면 마지막 스토리의 라우터만 주입된 채로 남아, 앞 스토리의 이미지를 눌러도 다른 창이
    // 열린다. 스토리마다 iframe으로 그려 나눈다
    docs: { story: { inline: false, height: '480px' } },
  },
} satisfies Meta<typeof GlobalImageViewer>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

// 창 자체의 모양은 패키지의 ImageViewer 스토리가 본다. 여기는 이 앱의 배선을 본다. GlobalImageViewer가 마운트 즉시
// useBackClosableOverlay(useNavigate)를 호출한다 - <Router> 조상 없이는 렌더 자체가 크래시한다(addon-vitest가
// 스토리를 실제 컴포넌트 테스트로 실행하면서 2026-09-16 처음 발견). 그 훅은 열림을 라우터가 가 있는
// 위치(RouterEvents)에서 읽어, MemoryRouter 아래에서는 눌러도 창이 열리지 않는다. 그래서 앱의
// RouterProvider.tsx와 같은 주입을 하되, 실제 브라우저 히스토리를 건드리지 않는 메모리 라우터를 쓴다.
function AppLikeRouter({ children }: { children: ReactNode }) {
  const [router] = useState(() => createMemoryRouter([{ path: '*', element: children }]));

  useEffect(() => {
    NavigationService.setNavigate(router.navigate.bind(router));
    RouterEvents.setSource(router);
  }, [router]);

  return <RouterProvider router={router} future={{ v7_startTransition: true }} />;
}

/**
 * 실제 댓글 첨부 이미지 소비 지점(MarkdownContent)을 그대로 통합해
 * 클릭 → 열림 → ESC 닫기 흐름을 검증하기 위한 스토리.
 * Storybook과 함께 나가는 정적 파일을 참조해 네트워크 없이 결정적으로 로드된다. 공개 주소는 하위 경로라
 * 지금 문서의 주소에서 계산한다.
 */
export const CommentAttachmentIntegration: Story = {
  render: () => (
    <AppLikeRouter>
      <div className="flex flex-col gap-3">
        <GlobalImageViewer />
        <MarkdownContent
          content={new URL('favicons/android-chrome-512x512.png', document.baseURI).href}
        />
      </div>
    </AppLikeRouter>
  ),
};

/**
 * 가로형·세로형 이미지가 섞인 갤러리 - 이전/다음 버튼이 이미지 비율과 무관하게
 * 항상 같은 화면 위치에 있는지(연속 클릭이 가능한지) 확인하기 위한 스토리.
 * 실제 소비 지점(MarkdownContent)을 그대로 통합해 프로덕션 경로를 검증한다.
 */
export const MixedAspectRatioGallery: Story = {
  render: () => (
    <AppLikeRouter>
      <div className="flex flex-col gap-3">
        <GlobalImageViewer />
        <MarkdownContent
          content={[
            'https://picsum.photos/seed/link-sphere-landscape/1200/675.jpg',
            'https://picsum.photos/seed/link-sphere-portrait/900/1600.jpg',
            'https://picsum.photos/seed/link-sphere-square/1000/1000.jpg',
          ].join('\n')}
        />
      </div>
    </AppLikeRouter>
  ),
};
