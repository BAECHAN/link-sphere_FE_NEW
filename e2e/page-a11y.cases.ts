import AxeBuilder from '@axe-core/playwright';
import { test as signedOutTest, type Page } from '@playwright/test';
import { findFocusIndicatorProblems } from './focus-indicator.cases';
import { test as signedInTest, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockRecordPostView } from './mocks/post.mock';
import { mockComments } from './mocks/comment.mock';
import { mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { mockInbox } from './mocks/notification.mock';
import { mockAppeals, mockHiddenPost } from './mocks/appeal.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import type { PageA11yRoute } from '@/test/page-a11y-routes';
import { mockOtherAccount } from '@/mocks/fixtures/account.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockComment, mockMyCommentListResponse } from '@/mocks/fixtures/comment.fixtures';
import { mockCommentAppeal, mockPostAppeal } from '@/mocks/fixtures/appeal.fixtures';
import {
  mockModerationNotification,
  mockNotification,
} from '@/mocks/fixtures/notification.fixtures';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import type { Comment } from '@/entities/comment/model/comment.schema';
import type { InboxNotification } from '@/entities/notification/model/notification.dto';
import type { Post } from '@/entities/post/model/post.schema';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

type Screen = 'desktop' | 'mobile';

interface PageA11yCase {
  /** 테스트 이름에 쓰는 화면 이름 */
  name: string;
  /** 화면을 열고, 재려는 상태까지 간다. 그 상태가 화면에 나온 것을 확인하고 끝낸다 */
  open: (page: Page) => Promise<void>;
  /** 로그인하지 않았을 때만 볼 수 있는 화면 */
  signedOutOnly?: true;
  /** 컴퓨터나 폰 한쪽에만 있는 상태 */
  only?: Screen;
  /**
   * 화면 전체가 아니라 이 요소만 잰다. 펼친 메뉴와 종 아래 펼침 창에만 쓴다 - 메뉴는 `body` 바로 아래에 그려져, 전체를 재면 영역(landmark)
   * 밖의 내용으로 잡힌다. 메뉴는 영역을 훑어 찾아가는 내용이 아니라 버튼을 눌러야 나오고 초점이 바로 들어가는 것이라
   * 영역에 넣지 않는다. 뒤의 화면은 메뉴를 열지 않은 사례가 전체를 잰다. 연 메뉴만 재는 방법은 Playwright 문서의 예와
   * 같다(https://playwright.dev/docs/accessibility-testing "Configuring axe to scan a specific part of a page")
   */
  scope?: string;
}

const OPEN_MENU = '[role="menu"]';
const OPEN_POPOVER = '[role="dialog"]';

const RECENT_SEARCH = 'recent query';

// 글과 댓글은 모양이 다른 조각(AI 요약·비공개·의미 검색 안내·나만 보는 메모·답글·삭제된 댓글·본문 링크)이 한 화면에 모두 나오게 한다
const summarizedPost: Post = {
  ...mockPost,
  aiSummary: 'This is a test summary',
  aiStatus: 'COMPLETED',
  memo: 'Memo only the writer sees',
  // 좋아요 수는 두 자리로 둔다 - axe는 글자가 하나뿐이면 대비를 판정하지 않는다
  stats: { viewCount: 3, likeCount: 12, commentCount: 4, bookmarkCount: 1 },
  userInteractions: { isLiked: true, isBookmarked: true, bookmarkFolderIds: [] },
};
const privatePost: Post = {
  ...mockPost,
  id: 'post-uuid-2',
  title: 'Private Article',
  isPrivate: true,
  // 운영자가 숨긴 내 글이기도 하다
  hiddenReason: 'SPAM',
};
const otherAuthorPost: Post = {
  ...mockPost,
  id: 'post-uuid-3',
  title: 'Article by someone else',
  description: null,
  isSemanticMatch: true,
  categories: [{ id: 2, name: 'Backend' }],
  author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: undefined },
};

const HIDDEN_COMMENT_ID = 'comment-uuid-5';
const comments: Comment[] = [
  {
    ...mockComment,
    content: 'See [the guide](https://example.com/guide) and `code`',
    likeCount: 12,
    isLiked: true,
    replies: [
      {
        ...mockComment,
        id: 'comment-uuid-2',
        content: 'This is a test reply',
        author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: null },
      },
    ],
  },
  { ...mockComment, id: 'comment-uuid-3', isDeleted: true, content: '' },
  // 남이 보는 숨긴 댓글과 숨긴 내 댓글
  {
    ...mockComment,
    id: 'comment-uuid-4',
    isHidden: true,
    content: '운영자가 숨긴 댓글이에요.',
    author: { id: '00000000-0000-0000-0000-000000000000', nickname: '', image: null },
  },
  { ...mockComment, id: HIDDEN_COMMENT_ID, isHidden: true, hiddenReason: 'ABUSE' },
];

// 읽은 줄과 읽지 않은 줄은 글자색이 다르다
const notifications: InboxNotification[] = [
  mockNotification,
  { ...mockNotification, id: 'notification-uuid-2', type: 'REPLY', isRead: true },
  { ...mockModerationNotification, id: 'notification-uuid-3' },
  { ...mockModerationNotification, id: 'notification-uuid-4', isRead: true },
];

async function mockPageApis(page: Page) {
  const posts = {
    ...mockPostListResponse,
    content: [summarizedPost, privatePost, otherAuthorPost],
  };

  await page.route(
    (url) => isApiPath(url, ENDPOINTS.post.base),
    (route) => route.fulfill({ json: wrapResponse(posts) })
  );
  await page.route(
    (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
    (route) => route.fulfill({ json: wrapResponse(summarizedPost) })
  );
  await page.route(
    (url) => /^\/api\/bookmark\/folders\/[^/]+\/posts$/.test(url.pathname),
    (route) => route.fulfill({ json: wrapResponse(posts) })
  );
  await page.route(
    (url) => isApiPath(url, '/comment/my'),
    (route) => route.fulfill({ json: wrapResponse(mockMyCommentListResponse) })
  );
  await page.route(
    (url) => isApiPath(url, '/auth/email-verification/confirm'),
    (route) => route.fulfill({ json: wrapResponse(null) })
  );
  await mockCategoryOptions(page);
  await mockRecordPostView(page);
  await mockComments(page, comments);
  await mockBookmarkFolders(page);
  await mockInbox(page, { notifications, unseenCount: 12 });
  await mockAppeals(page, [mockPostAppeal, { ...mockCommentAppeal, targetId: HIDDEN_COMMENT_ID }]);
}

async function goToFeed(page: Page) {
  await page.goto('/post');
  await expect(page.getByRole('link', { name: privatePost.title })).toBeVisible();
}

async function goToDetail(page: Page) {
  await page.goto(`/post/${mockPost.id}`);
  await expect(page.getByText('This is a test reply')).toBeVisible();
}

// 검색창을 열면 최근 검색어가 함께 나온다
async function seedRecentSearch(page: Page) {
  await page.addInitScript(
    ([key, query]) => window.localStorage.setItem(key, JSON.stringify([query])),
    [STORAGE_KEYS.SEARCH.RECENT, RECENT_SEARCH] as const
  );
}

async function goToTitledPage(page: Page, path: string, title: string) {
  await page.goto(path);
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
}

async function goToHiddenPost(page: Page) {
  await mockHiddenPost(page);
  await page.goto(`/post/${mockPost.id}`);
  await expect(page.getByRole('button', { name: TEXTS.appeal.open }).first()).toBeVisible();
}

async function openPostMenu(page: Page) {
  await goToFeed(page);
  await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).first().click();
  await expect(page.getByRole('menuitem', { name: TEXTS.buttons.delete })).toBeVisible();
}

async function openOthersPostMenu(page: Page) {
  await goToFeed(page);
  await page
    .locator(`[data-post-menu-id="${otherAuthorPost.id}"]`)
    .getByRole('button', { name: TEXTS.ariaLabels.postMenu })
    .click();
}

async function openReportDialog(page: Page) {
  await openOthersPostMenu(page);
  await page.getByRole('menuitem', { name: TEXTS.report.open }).click();

  const dialog = page.getByRole('dialog', { name: TEXTS.report.title('POST') });

  await expect(dialog).toBeVisible();
  // 열린 직후의 클릭을 삼키는 가드(dialog.tsx)가 끝나기를 기다린다
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

  return dialog;
}

/**
 * 화면마다 "어떻게 열고 무엇이 보이면 다 열린 것인가"를 적은 표. 경로를 src/test/page-a11y-routes.ts에 더하고 여기 적지 않으면
 * type-check가 실패한다. 새 화면을 더하는 순서는 docs/FE-ARCHITECTURE.md §22
 */
const PAGE_CASES: Record<PageA11yRoute, PageA11yCase> = {
  '/post': { name: '글 목록', open: goToFeed },
  '/post/:id': { name: '글 상세', open: goToDetail },
  '/post/submit': {
    name: '글 등록',
    open: (page) => goToTitledPage(page, '/post/submit', TEXTS.post.form.create.title),
  },
  '/post/edit/:id': {
    name: '글 수정',
    open: async (page) => {
      await page.goto(`/post/edit/${mockPost.id}`);
      await expect(page.getByLabel(TEXTS.post.form.update.titleLabel)).toHaveValue(mockPost.title);
    },
  },
  '/bookmark': {
    name: '북마크',
    open: async (page) => {
      await page.goto('/bookmark');
      await expect(
        page.getByRole('button', { name: new RegExp(mockBookmarkFolder.name) }).first()
      ).toBeVisible();
    },
  },
  '/my/comments': {
    name: '내 댓글',
    open: (page) => goToTitledPage(page, '/my/comments', 'This is a test comment'),
  },
  '/my/account': {
    name: '계정 설정',
    open: (page) =>
      goToTitledPage(page, '/my/account', TEXTS.accountSettings.deleteSectionDescription),
  },
  '/notifications': {
    name: '알림',
    open: (page) => goToTitledPage(page, '/notifications', mockNotification.content),
  },
  '/whats-new': {
    name: '새로운 기능',
    open: (page) => goToTitledPage(page, '/whats-new', TEXTS.whatsNew.pageTitle),
  },
  '/guidelines': {
    name: '운영 원칙',
    open: (page) => goToTitledPage(page, '/guidelines', TEXTS.guidelines.pageTitle),
  },
  '/auth/login': {
    name: '로그인',
    signedOutOnly: true,
    open: (page) => goToTitledPage(page, '/auth/login', TEXTS.auth.login.title),
  },
  '/auth/sign-up': {
    name: '가입',
    signedOutOnly: true,
    open: (page) => goToTitledPage(page, '/auth/sign-up', TEXTS.auth.signup.title),
  },
  '/auth/forgot-password': {
    name: '비밀번호 찾기',
    signedOutOnly: true,
    open: (page) => goToTitledPage(page, '/auth/forgot-password', TEXTS.auth.forgotPassword.title),
  },
  '/auth/reset-password': {
    name: '비밀번호 재설정',
    signedOutOnly: true,
    open: (page) =>
      goToTitledPage(page, '/auth/reset-password?token=t', TEXTS.auth.resetPassword.subtitle),
  },
  '/auth/verify-email': {
    name: '이메일 인증',
    signedOutOnly: true,
    open: (page) =>
      goToTitledPage(page, '/auth/verify-email?token=t', TEXTS.auth.verifyEmail.successTitle),
  },
  '/version': {
    name: '배포 확인',
    open: (page) => goToTitledPage(page, '/version', TEXTS.version.devModeNotice),
  },
  '/403': {
    name: '접근 권한 없음',
    open: (page) => goToTitledPage(page, '/403', TEXTS.errors.forbidden.title),
  },
  '/500': {
    name: '서버 오류',
    open: (page) => goToTitledPage(page, '/500', TEXTS.errors.serverError.description),
  },
  '*': {
    name: '없는 주소',
    open: (page) => goToTitledPage(page, '/no-such-page', TEXTS.errors.notFound.title),
  },
};

/** 같은 화면에서 무언가를 열거나 켠 상태. 처음 열었을 때는 보이지 않는 조각을 잰다 */
const STATE_CASES: PageA11yCase[] = [
  {
    name: '글 목록 - 켠 필터',
    open: async (page) => {
      await goToFeed(page);
      const scopeChip = page.getByRole('button', { name: TEXTS.buttons.likedOnly });
      const categoryChip = page
        .getByRole('group', { name: TEXTS.ariaLabels.postCategoryFilters })
        .getByRole('button', { name: 'Frontend' });

      await scopeChip.click();
      await categoryChip.click();
      await expect(scopeChip).toHaveAttribute('aria-pressed', 'true');
      await expect(categoryChip).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('link', { name: privatePost.title })).toBeVisible();
    },
  },
  {
    name: '글 목록 - 펼친 AI 요약',
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.post.card.aiSummary }).click();
      await expect(page.getByText('This is a test summary')).toBeVisible();
    },
  },
  {
    name: '글 목록 - 계정 메뉴',
    scope: OPEN_MENU,
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu }).click();
      await expect(page.getByRole('menuitem', { name: TEXTS.nav.logOut })).toBeVisible();
    },
  },
  {
    name: '글 목록 - 비회원의 더보기 메뉴',
    signedOutOnly: true,
    scope: OPEN_MENU,
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.ariaLabels.moreMenu }).click();
      await expect(page.getByRole('menuitem', { name: TEXTS.whatsNew.pageTitle })).toBeVisible();
    },
  },
  {
    name: '글 목록 - 종 아래 펼침 창',
    only: 'desktop',
    scope: OPEN_POPOVER,
    open: async (page) => {
      await goToFeed(page);
      await page
        .getByRole('button', { name: TEXTS.ariaLabels.notificationBellWithCount('12') })
        .click();
      await expect(page.getByText(mockNotification.content).first()).toBeVisible();
    },
  },
  { name: '글 목록 - 글 메뉴', scope: OPEN_MENU, open: openPostMenu },
  {
    name: '글 목록 - 글 메뉴에서 고른 삭제',
    scope: OPEN_MENU,
    open: async (page) => {
      await openPostMenu(page);
      const deleteItem = page.getByRole('menuitem', { name: TEXTS.buttons.delete });

      await deleteItem.focus();
      await expect(deleteItem).toBeFocused();
    },
  },
  {
    name: '글 목록 - 삭제 확인창',
    open: async (page) => {
      await openPostMenu(page);
      await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
    },
  },
  { name: '글 상세 - 숨긴 내 글', open: goToHiddenPost },
  {
    name: '글 상세 - 다시 봐 달라고 하기 창',
    open: async (page) => {
      await goToHiddenPost(page);
      await page.getByRole('button', { name: TEXTS.appeal.open }).first().click();
      await expect(page.getByRole('dialog').getByRole('textbox')).toBeFocused();
    },
  },
  {
    name: '글 목록 - 남의 글 메뉴',
    scope: OPEN_MENU,
    open: async (page) => {
      await openOthersPostMenu(page);
      await expect(page.getByRole('menuitem', { name: TEXTS.report.open })).toBeVisible();
    },
  },
  {
    name: '글 목록 - 이유를 고르지 않고 누른 신고 창',
    open: async (page) => {
      const dialog = await openReportDialog(page);

      await dialog.getByRole('button', { name: TEXTS.report.submit }).click();
      await expect(dialog.getByText(TEXTS.validation.reportReasonRequired)).toBeVisible();
    },
  },
  {
    name: '글 목록 - 안내 상자가 열린 신고 창',
    open: async (page) => {
      const dialog = await openReportDialog(page);

      await dialog.getByRole('radio', { name: TEXTS.report.reasons.SELF_HARM.label }).click();
      await expect(dialog.getByText(TEXTS.report.selfHarmNotice)).toBeVisible();
    },
  },
  {
    name: '글 목록 - 설명 칸이 열린 신고 창',
    open: async (page) => {
      const dialog = await openReportDialog(page);

      await dialog.getByRole('radio', { name: TEXTS.report.reasons.OTHER.label }).click();
      await dialog.getByRole('button', { name: TEXTS.report.submit }).click();
      await expect(dialog.getByText(TEXTS.validation.reportDetailRequired)).toBeVisible();
    },
  },
  {
    name: '글 목록 - 폴더 고르기 창',
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first().click();
      await expect(
        page.getByRole('dialog').getByText(mockBookmarkFolder.name, { exact: true }).first()
      ).toBeVisible();
    },
  },
  {
    name: '글 목록 - 글자 수가 보이는 메모 창',
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.post.card.memo }).click();
      await expect(page.getByRole('dialog').getByRole('textbox')).toHaveValue(summarizedPost.memo!);
    },
  },
  {
    name: '글 목록 - 마우스를 올린 내 메모',
    only: 'desktop',
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.post.card.memo }).hover();
    },
  },
  // 마우스를 올리면 색이 바뀌는 빨간 글자. 폰은 마우스가 없어 컴퓨터에서만 잰다
  {
    name: '글 목록 - 마우스를 올린 초기화',
    only: 'desktop',
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.buttons.reset }).hover();
    },
  },
  {
    name: '글 목록 - 마우스를 올린 좋아요',
    only: 'desktop',
    open: async (page) => {
      await goToFeed(page);
      await page
        .getByRole('button', { name: TEXTS.ariaLabels.unlikeWithCount(12) })
        .first()
        .hover();
    },
  },
  {
    name: '글 상세 - 마우스를 올린 댓글 좋아요',
    only: 'desktop',
    open: async (page) => {
      await goToDetail(page);
      await page
        .getByRole('button', { name: TEXTS.ariaLabels.unlikeWithCount(12) })
        .last()
        .hover();
    },
  },
  {
    name: '글 목록 - 폴더 고르기 창에서 마우스를 올린 북마크 제거',
    only: 'desktop',
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkChange }).first().click();
      await page
        .getByRole('dialog')
        .getByRole('button', { name: TEXTS.bookmark.folder.removeBookmark })
        .hover();
    },
  },
  {
    name: '글 목록 - 로그인 창',
    signedOutOnly: true,
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.nav.logIn }).click();
      await expect(page.getByRole('dialog', { name: TEXTS.auth.guard.title })).toBeVisible();
    },
  },
  {
    name: '글 목록 - 왼쪽 메뉴',
    only: 'mobile',
    open: async (page) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.nav.openMenu }).click();
      await expect(
        page.locator('aside.z-drawer').getByRole('button', { name: TEXTS.ariaLabels.close })
      ).toBeVisible();
    },
  },
  {
    name: '글 목록 - 최근 검색어가 있는 검색창',
    only: 'desktop',
    open: async (page) => {
      await seedRecentSearch(page);
      await goToFeed(page);
      await page.getByPlaceholder(TEXTS.placeholders.postSearch).click();
      await expect(page.getByText(RECENT_SEARCH)).toBeVisible();
    },
  },
  {
    name: '글 목록 - 최근 검색어가 있는 검색창',
    only: 'mobile',
    open: async (page) => {
      await seedRecentSearch(page);
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.nav.openSearch }).click();
      await expect(page.getByText(RECENT_SEARCH)).toBeVisible();
    },
  },
  {
    name: '글 상세 - 답글 칸과 댓글 수정 칸',
    open: async (page) => {
      await goToDetail(page);
      await page.getByRole('button', { name: TEXTS.comment.item.reply }).first().click();
      await expect(page.getByPlaceholder(TEXTS.comment.form.replyPlaceholder)).toBeVisible();
      await page.getByRole('button', { name: TEXTS.ariaLabels.commentMenu }).first().click();
      await page.getByRole('menuitem', { name: TEXTS.comment.item.edit }).click();
      await expect(page.getByPlaceholder(TEXTS.comment.form.editPlaceholder)).toBeVisible();
    },
  },
  {
    name: '화면을 그리지 못했을 때',
    open: async (page) => {
      // 화면 코드를 받지 못하면 한 번 새로고침한 뒤에도 실패할 때 안내 화면이 나온다(AppErrorFallback.tsx)
      await page.route('**/src/pages/version/VersionPage.tsx*', (route) => route.abort());
      await goToTitledPage(page, '/version', TEXTS.errors.unexpected.title);
    },
  },
  {
    name: '글 상세 - 볼 수 없는 글',
    open: async (page) => {
      await page.route(
        (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
        (route) =>
          route.fulfill({
            status: 404,
            json: { status: 404, code: 'POST_NOT_FOUND', message: '', timestamp: '' },
          })
      );
      await goToTitledPage(page, `/post/${mockPost.id}`, TEXTS.post.detail.notFound.title);
    },
  },
  {
    name: '북마크 - 폴더 화면',
    open: async (page) => {
      await page.goto(`/bookmark?folder=${mockBookmarkFolder.id}`);
      await expect(page.getByRole('link', { name: privatePost.title })).toBeVisible();
    },
  },
  {
    name: '로그인 - 검증 오류',
    signedOutOnly: true,
    open: async (page) => {
      await goToTitledPage(page, '/auth/login', TEXTS.auth.login.title);
      await page.getByRole('button', { name: TEXTS.auth.login.signIn, exact: true }).click();
      await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();
    },
  },
  {
    name: '가입 - 검증 오류',
    signedOutOnly: true,
    open: async (page) => {
      await goToTitledPage(page, '/auth/sign-up', TEXTS.auth.signup.title);
      await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill('abc');
      await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('not-an-email');
      await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).blur();
      await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();
    },
  },
  {
    name: '비밀번호 재설정 - 쓸 수 없는 링크',
    signedOutOnly: true,
    open: (page) =>
      goToTitledPage(page, '/auth/reset-password', TEXTS.auth.resetPassword.invalidTokenTitle),
  },
];

/**
 * 테마를 바꾸고 색이 다 바뀔 때까지 기다린다. 앱은 정한 테마가 없으면 기기 설정을 따르므로 화면을 다시 열지 않고
 * 기기 설정만 바꾼다. 색이 바뀌는 도중에 재면 중간 색의 대비가 나온다.
 */
async function switchTheme(page: Page, theme: 'light' | 'dark') {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveClass(new RegExp(`(^| )${theme}( |$)`));
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          animation.playState !== 'running' ||
          animation.effect?.getComputedTiming().iterations === Infinity
      )
  );
}

/** 위반을 "규칙: 요소" 한 줄씩으로 줄인다. 실패 출력에서 무엇을 고칠지 바로 보인다 */
async function findViolations(page: Page, scope?: string) {
  const builder = new AxeBuilder({ page });
  const { violations } = await (scope ? builder.include(scope) : builder).analyze();

  return violations.flatMap((violation) =>
    violation.nodes.map(
      (node) =>
        `${violation.id}: ${node.target.join(' ')} - ${(node.any[0] ?? node.all[0] ?? node.none[0])?.message ?? violation.help}`
    )
  );
}

/**
 * 모든 화면과 열린 상태를 밝은 테마와 어두운 테마로 잰다. 규칙을 끄지 않고, 재는 범위는 펼친 메뉴와 펼침 창(scope)만 좁힌다. 프로젝트(데스크톱·Pixel 5)마다
 * 스펙 파일이 하나씩 이 함수를 부른다 - Playwright 프로젝트가 파일 이름(*.mobile.spec.ts)으로 갈려서다.
 */
export function describePageA11y(screen: Screen) {
  const cases = [...Object.values(PAGE_CASES), ...STATE_CASES].filter(
    ({ only }) => only === undefined || only === screen
  );

  signedInTest.describe('화면 접근성', () => {
    for (const pageCase of cases) {
      // has-session 플래그가 있으면 로그인 상태가 된다 - 로그인하지 않은 사례만 auth.fixture를 쓰지 않는다
      const test = pageCase.signedOutOnly ? signedOutTest : signedInTest;

      test(pageCase.name, async ({ page }) => {
        await installCatchAll(page);

        if (!pageCase.signedOutOnly) {
          await mockAuthRefresh(page);
          await mockAccountQuery(page);
        }

        await mockPageApis(page);
        await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
        await pageCase.open(page);

        for (const theme of ['light', 'dark'] as const) {
          await switchTheme(page, theme);
          expect.soft(await findViolations(page, pageCase.scope), `${theme} 테마`).toEqual([]);
        }

        // 초점을 옮기면 펼침 목록이 열리는 등 화면이 바뀌므로 위의 검사가 다 끝난 뒤에 본다
        for (const theme of ['dark', 'light'] as const) {
          await switchTheme(page, theme);
          const { checked, problems } = await findFocusIndicatorProblems(page, pageCase.scope);

          expect.soft(checked, `${theme} 테마에서 초점을 받은 요소`).toBeGreaterThan(0);
          expect.soft(problems, `${theme} 테마의 초점 표시`).toEqual([]);
        }
      });
    }
  });
}
