import { lazy, Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard';
import { useAppVersionCheck } from '@/shared/hooks/useAppVersionCheck';
import { useNewVersionReload } from '@/shared/hooks/useNewVersionReload';
import { RouteAlertDialogs } from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs';
import { CenteredSpinner } from '@baechan/ui/elements/CenteredSpinner';
import { useFcmForegroundMessage } from '@/app/hooks/useFcmForegroundMessage';
import { useLeaveOnMemberChange } from '@/app/hooks/useLeaveOnMemberChange';
import { useRestoreOverlayAfterSignIn } from '@/app/hooks/useRestoreOverlayAfterSignIn';
import { useServiceWorkerMessage } from '@/app/hooks/useServiceWorkerMessage';
import { useOpenShortcutDialogByKey } from '@/widgets/layout/shortcut-dialog/hooks/useOpenShortcutDialogByKey';
import { useScreenTitle } from '@/app/hooks/useScreenTitle';

// 비로그인 방문자 대다수는 한 번도 열지 않는 모달이라 초기 번들에서 뺀다(form-vendor
// 포함) - 실측: 2026-09-26 빌드에서 이 모듈이 진입 청크에 정적으로 포함돼 있었다
// (docs/plans/2026-09-25-lighthouse-perf.md 참고). fallback={null}인 자체 Suspense로
// 감싸 Outlet과 같은 경계를 타지 않게 한다 - 같은 경계였다면 이 청크가 늦게 도착할 때
// 페이지 본문까지 함께 멈춘다.
const LoginDialog = lazy(() =>
  import('@/widgets/layout/login-dialog/ui/LoginDialog').then((module) => ({
    default: module.LoginDialog,
  }))
);

// 카드 북마크 버튼의 폴더 선택 창 - 카드 밖에 하나만 둬, 카드가 목록에서 빠져도 창이 끝까지 닫힌다
// (docs/BOOKMARK.md §5). LoginDialog와 같은 이유로 진입 청크에서 빼고 자체 Suspense로 감싼다.
const PostBookmarkFolderDialogHost = lazy(() =>
  import('@/widgets/bookmark/post-folder-dialog/ui/PostBookmarkFolderDialogHost').then(
    (module) => ({
      default: module.PostBookmarkFolderDialogHost,
    })
  )
);

// 카드의 메모 창 - 같은 이유로 카드 밖에 하나만 두고 진입 청크에서 뺀다
const GlobalPostMemoDialog = lazy(() =>
  import('@/features/post/memo/ui/GlobalPostMemoDialog').then((module) => ({
    default: module.GlobalPostMemoDialog,
  }))
);

// 숨긴 글·댓글을 다시 봐 달라고 하는 창 - 같은 이유로 하나만 두고 진입 청크에서 뺀다
const GlobalAppealDialog = lazy(() =>
  import('@/features/appeal/create/ui/GlobalAppealDialog').then((module) => ({
    default: module.GlobalAppealDialog,
  }))
);

// 신고 창 - 같은 이유로 하나만 두고 진입 청크에서 뺀다
const GlobalReportDialog = lazy(() =>
  import('@/features/report/create/ui/GlobalReportDialog').then((module) => ({
    default: module.GlobalReportDialog,
  }))
);

// 이미지 확대 창 - 같은 이유로 진입 청크에서 뺀다. 확대 라이브러리(react-zoom-pan-pinch)는 사진을 누른 뒤에만 쓴다
const GlobalImageViewer = lazy(() =>
  import('@/shared/ui/elements/dialog/image-viewer/GlobalImageViewer').then((module) => ({
    default: module.GlobalImageViewer,
  }))
);

// 키보드 단축키 도움말 창 - 같은 이유로 진입 청크에서 뺀다. 여는 키는 useOpenShortcutDialogByKey가 듣는다
const ShortcutDialog = lazy(() =>
  import('@/widgets/layout/shortcut-dialog/ui/ShortcutDialog').then((module) => ({
    default: module.ShortcutDialog,
  }))
);

/**
 * Root Layout
 * Provides ScrollRestoration for the entire router
 */
export function RootLayout() {
  useFcmForegroundMessage();
  useServiceWorkerMessage();
  useUnsavedChangesGuard();
  // 쓰는 중에 다른 회원으로 바뀌면 쓰던 글을 버리고 피드로 간다(로그인이 풀려도 쓰던 화면에 두기 때문)
  useLeaveOnMemberChange();
  // 창에 쓰던 글은 같은 회원으로 다시 로그인하면 창과 함께 되살린다
  useRestoreOverlayAfterSignIn();
  useAppVersionCheck();
  useOpenShortcutDialogByKey();
  useScreenTitle();

  const isReloadingForNewVersion = useNewVersionReload();

  // 새 배포 감지 후 첫 라우트 이동은 full page load로 대체한다. 구 빌드가 목적지를
  // 그리기 시작하면(페이지 청크 다운로드 + 그 페이지의 쿼리) 전부 버려질 작업이므로
  // Outlet 자체를 렌더하지 않는다 - AppShellLayout의 인증 대기 게이트와 같은 형태.
  if (isReloadingForNewVersion) {
    return <CenteredSpinner className="h-screen" />;
  }

  return (
    <>
      <ScrollRestoration />
      <Outlet />
      <Suspense fallback={null}>
        <LoginDialog />
      </Suspense>
      <Suspense fallback={null}>
        <PostBookmarkFolderDialogHost />
      </Suspense>
      <Suspense fallback={null}>
        <GlobalPostMemoDialog />
      </Suspense>
      <Suspense fallback={null}>
        <GlobalAppealDialog />
      </Suspense>
      <Suspense fallback={null}>
        <GlobalReportDialog />
      </Suspense>
      <Suspense fallback={null}>
        <GlobalImageViewer />
      </Suspense>
      <Suspense fallback={null}>
        <ShortcutDialog />
      </Suspense>
      <RouteAlertDialogs />
    </>
  );
}
