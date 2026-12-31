import type { Locator, Page, Route } from '@playwright/test';
import { test as signedOutTest } from '@playwright/test';
import { test as signedInTest, expect } from './fixtures/auth.fixture';
import { folderRow } from './fixtures/bookmark-folder-row';
import { holdResponse } from './fixtures/pending-recorder';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh, mockEmailAvailability } from './mocks/auth.mock';
import { mockAccountQuery, mockNicknameAvailability } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostDetail, mockPosts, mockRecordPostView } from './mocks/post.mock';
import { mockComments } from './mocks/comment.mock';
import { mockBookmarkFolderPosts, mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { mockAppeals, mockHiddenPost } from './mocks/appeal.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { mockOthersPostPages } from './mocks/report.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import type { SubmitSite } from '@/test/submit-sites';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { mockLoginResponse } from '@/mocks/fixtures/auth.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

interface DoublePressCase {
  /** 테스트 이름에 쓰는 동작 이름 */
  name: string;
  /** 몇 번 나가는지 셀 쓰기 요청 */
  isTargetRequest: (url: URL, method: string) => boolean;
  /** 붙잡아 둔 요청을 놓아줄 때의 성공 응답 */
  respond: (route: Route) => Promise<void>;
  /** 화면을 열고 보내기 직전까지 간다. 두 번 누를 버튼을 돌려준다 */
  prepare: (page: Page) => Promise<Locator>;
  /** 마우스로 두 번 누르는 대신 할 일. 버튼을 거치지 않는 단축키에 쓴다 */
  pressTwice?: (page: Page, target: Locator) => Promise<void>;
  /** 로그인하지 않았을 때만 볼 수 있는 화면 */
  signedOutOnly?: true;
}

const VALID_PASSWORD = 'TestPass1!';
const NEW_NAME = '새 이름';

const okWith =
  (data: unknown, status = 200) =>
  (route: Route) =>
    route.fulfill({ status, json: wrapResponse(data) });
const noContent = (route: Route) => route.fulfill({ status: 204 });

const matches = (method: string, path: string | RegExp) => (url: URL, requestMethod: string) =>
  method === requestMethod &&
  (typeof path === 'string' ? isApiPath(url, path) : path.test(url.pathname));

const requiredField = (page: Page, label: string) => page.getByLabel(`${label}*`, { exact: true });

/** 창은 뜬 직후의 클릭을 삼킨다 - 볼 수 있는 이벤트가 없어 그 시간만큼 기다린다(bookmark.spec.ts 선례) */
async function waitForClickable(page: Page, dialog: Locator) {
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
}

async function confirmButton(page: Page, name: string) {
  const dialog = page.getByRole('alertdialog');

  await waitForClickable(page, dialog);

  return dialog.getByRole('button', { name });
}

async function openDetail(page: Page) {
  await page.goto(`/post/${mockPost.id}`);
  await expect(page.getByText(mockComment.content)).toBeVisible();
}

async function openPostMenu(page: Page) {
  await page.goto('/post');
  await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
}

async function openCommentMenu(page: Page) {
  await openDetail(page);
  await page.getByRole('button', { name: TEXTS.ariaLabels.commentMenu }).click();
}

async function openFolderMenu(page: Page) {
  await page.goto('/bookmark');
  await folderRow(page, mockBookmarkFolder.name).hover();
  await page
    .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
    .click();
}

/** 폴더 이름 입력의 보내기 버튼. 이름이 아이콘뿐이라 [취소] 옆 버튼으로 찾는다 */
const besideCancel = (container: Locator) =>
  container
    .getByRole('button', { name: TEXTS.buttons.cancel })
    .locator('xpath=following-sibling::button');

async function fillComment(page: Page) {
  await openDetail(page);

  const input = page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder);

  await input.fill('정말 유용한 글이네요!');

  return input;
}

async function fillCommentEdit(page: Page) {
  await openCommentMenu(page);
  await page.getByRole('menuitem', { name: TEXTS.comment.item.edit }).click();

  const input = page.getByPlaceholder(TEXTS.comment.form.editPlaceholder);

  await input.fill('고친 댓글');

  return input;
}

const createComment: Pick<DoublePressCase, 'isTargetRequest' | 'respond'> = {
  isTargetRequest: matches('POST', /^\/api\/post\/[^/]+\/comment$/),
  respond: okWith({ ...mockComment, id: 'comment-uuid-new' }, 201),
};
const updateComment: Pick<DoublePressCase, 'isTargetRequest' | 'respond'> = {
  isTargetRequest: matches('PATCH', /^\/api\/comment\/[^/]+$/),
  respond: okWith(mockComment),
};
const createFolder: Pick<DoublePressCase, 'isTargetRequest' | 'respond'> = {
  isTargetRequest: matches('POST', ENDPOINTS.bookmark.folders),
  respond: okWith({ ...mockBookmarkFolder, id: 'folder-uuid-new' }, 201),
};

/**
 * 보내는 곳마다 "어떻게 열고 무엇을 두 번 누르는가"를 적은 표. 이름을 src/test/submit-sites.ts에 더하고 여기 적지 않으면
 * type-check가 실패한다. 더하는 순서는 docs/FE-ARCHITECTURE.md §31
 */
const SUBMIT_CASES: Record<SubmitSite, DoublePressCase> = {
  'useCreatePost › useCreatePostMutation': {
    name: '글 등록',
    isTargetRequest: matches('POST', ENDPOINTS.post.base),
    respond: okWith({ ...mockPost, id: 'post-uuid-new' }, 201),
    prepare: async (page) => {
      await page.goto('/post/submit');
      await page.getByLabel(/^URL/).fill('https://newlink.example.com/article');

      return page.getByRole('button', { name: TEXTS.post.form.create.submit });
    },
  },
  'useUpdatePost › useUpdatePostMutation': {
    name: '글 수정',
    isTargetRequest: matches('PATCH', /^\/api\/post\/[^/]+$/),
    respond: okWith(mockPost),
    prepare: async (page) => {
      await page.goto(`/post/edit/${mockPost.id}`);

      const title = page.getByLabel(TEXTS.post.form.update.titleLabel);

      await expect(title).toHaveValue(mockPost.title);
      await title.fill(NEW_NAME);

      return page.getByRole('button', { name: TEXTS.post.form.update.update });
    },
  },
  'useDeletePost › useDeletePostMutation': {
    name: '글 삭제',
    isTargetRequest: matches('DELETE', /^\/api\/post\/[^/]+$/),
    respond: noContent,
    prepare: async (page) => {
      await openPostMenu(page);
      await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();

      return confirmButton(page, TEXTS.buttons.delete);
    },
  },
  'usePostCard › useUpdatePostVisibilityMutation': {
    name: '글 공개 전환',
    isTargetRequest: matches('PATCH', /^\/api\/post\/[^/]+\/visibility$/),
    respond: okWith(mockPost),
    prepare: async (page) => {
      await openPostMenu(page);
      await page.getByRole('menuitem', { name: TEXTS.post.card.privateLabel }).click();

      return confirmButton(page, TEXTS.post.card.visibilityConfirmButtonToPrivate);
    },
  },
  'useAppealForm › useCreateAppealMutation': {
    name: '숨긴 글을 다시 봐 달라고 하기',
    isTargetRequest: matches('POST', ENDPOINTS.appeal),
    respond: okWith(null),
    prepare: async (page) => {
      await mockHiddenPost(page);
      await page.goto(`/post/${mockPost.id}`);
      await page.getByRole('button', { name: TEXTS.appeal.open }).click();

      const dialog = page.getByRole('dialog', { name: TEXTS.appeal.title });

      await waitForClickable(page, dialog);
      await dialog.getByRole('textbox').fill(NEW_NAME);

      return dialog.getByRole('button', { name: TEXTS.appeal.submit });
    },
  },
  'useReportForm › useCreateReportMutation': {
    name: '신고하기',
    isTargetRequest: matches('POST', ENDPOINTS.report.base),
    respond: okWith(null),
    prepare: async (page) => {
      await mockOthersPostPages(page);
      await openPostMenu(page);
      await page.getByRole('menuitem', { name: TEXTS.report.open }).click();

      const dialog = page.getByRole('dialog', { name: TEXTS.report.title('POST') });

      await waitForClickable(page, dialog);
      await dialog.getByRole('radio', { name: TEXTS.report.reasons.SPAM.label }).click();

      return dialog.getByRole('button', { name: TEXTS.report.submit });
    },
  },
  'usePostMemoForm › useUpdatePostMemoMutation': {
    name: '메모 저장',
    isTargetRequest: matches('PUT', /^\/api\/post\/[^/]+\/memo$/),
    respond: okWith({ memo: NEW_NAME }),
    prepare: async (page) => {
      await openPostMenu(page);
      await page.getByRole('menuitem', { name: TEXTS.post.memo.add }).click();

      const dialog = page.getByRole('dialog', { name: TEXTS.post.memo.title });

      await waitForClickable(page, dialog);
      await dialog.getByRole('textbox').fill(NEW_NAME);

      return dialog.getByRole('button', { name: TEXTS.post.memo.save });
    },
  },
  'useCreateComment › useCreateCommentMutation': {
    name: '댓글 등록',
    ...createComment,
    prepare: async (page) => {
      await fillComment(page);

      return page.getByRole('button', { name: TEXTS.comment.form.submitComment });
    },
  },
  'useCreateComment › useCreateReplyMutation': {
    name: '답글 등록',
    isTargetRequest: matches('POST', /^\/api\/comment\/[^/]+\/reply$/),
    respond: okWith({ ...mockComment, id: 'comment-uuid-new' }, 201),
    prepare: async (page) => {
      await openDetail(page);
      await page.getByRole('button', { name: TEXTS.comment.item.reply }).click();
      await page.getByPlaceholder(TEXTS.comment.form.replyPlaceholder).fill('저도요');

      return page.getByRole('button', { name: TEXTS.comment.form.submitReply });
    },
  },
  'useUpdateComment › useUpdateCommentMutation': {
    name: '댓글 수정',
    ...updateComment,
    prepare: async (page) => {
      const input = await fillCommentEdit(page);

      // 글 카드의 북마크 저장 버튼과 이름이 겹쳐 수정 칸 안에서 찾는다
      return page
        .locator('form')
        .filter({ has: input })
        .getByRole('button', { name: TEXTS.comment.form.save });
    },
  },
  'useDeleteComment › useDeleteCommentMutation': {
    name: '댓글 삭제',
    isTargetRequest: matches('DELETE', /^\/api\/comment\/[^/]+$/),
    respond: noContent,
    prepare: async (page) => {
      await openCommentMenu(page);
      await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();

      return confirmButton(page, TEXTS.buttons.delete);
    },
  },
  'useCreateFolderForm › useCreateBookmarkFolderMutation': {
    name: '사이드바에서 폴더 만들기',
    ...createFolder,
    prepare: async (page) => {
      await page.goto('/bookmark');

      const sidebar = page
        .getByRole('complementary')
        .filter({ hasText: TEXTS.bookmark.folder.uncategorized });

      await sidebar.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
      await sidebar.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill(NEW_NAME);

      return besideCancel(sidebar);
    },
  },
  'useNewFolderInput › useCreateBookmarkFolderMutation': {
    name: '저장 창에서 폴더 만들기',
    ...createFolder,
    prepare: async (page) => {
      await page.goto('/post');
      await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).click();

      const dialog = page.getByRole('dialog');

      await waitForClickable(page, dialog);
      await dialog.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
      await dialog.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill(NEW_NAME);

      return besideCancel(dialog);
    },
  },
  'useRenameBookmarkFolder › useUpdateBookmarkFolderMutation': {
    name: '폴더 이름 바꾸기',
    isTargetRequest: matches('PATCH', /^\/api\/bookmark\/folders\/[^/]+$/),
    respond: okWith({ ...mockBookmarkFolder, name: NEW_NAME }),
    prepare: async (page) => {
      await openFolderMenu(page);
      await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).click();

      const sidebar = page
        .getByRole('complementary')
        .filter({ hasText: TEXTS.bookmark.folder.uncategorized });

      await sidebar.getByRole('textbox').fill(NEW_NAME);

      return besideCancel(sidebar);
    },
  },
  'useFolderActions › useDeleteBookmarkFolderMutation': {
    name: '폴더 삭제',
    isTargetRequest: matches('DELETE', /^\/api\/bookmark\/folders\/[^/]+$/),
    respond: noContent,
    prepare: async (page) => {
      await openFolderMenu(page);
      await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();

      return confirmButton(page, TEXTS.buttons.delete);
    },
  },
  'useLogin › useLoginMutation': {
    name: '로그인',
    signedOutOnly: true,
    isTargetRequest: matches('POST', ENDPOINTS.auth.login),
    respond: okWith(mockLoginResponse),
    prepare: async (page) => {
      await page.goto('/auth/login');
      await requiredField(page, TEXTS.labels.email).fill('test@example.com');
      await requiredField(page, TEXTS.labels.password).fill(VALID_PASSWORD);

      return page.getByRole('button', { name: TEXTS.auth.login.signIn, exact: true });
    },
  },
  'useAuth › useLogoutMutation': {
    name: '로그아웃',
    isTargetRequest: matches('POST', '/auth/logout'),
    respond: okWith(null),
    prepare: async (page) => {
      await page.goto('/post');
      await page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu }).click();

      return page.getByRole('menuitem', { name: TEXTS.nav.logOut });
    },
  },
  'useLogoutAll › useLogoutAllMutation': {
    name: '모든 기기에서 로그아웃',
    isTargetRequest: matches('POST', '/auth/logout-all'),
    respond: okWith(null),
    prepare: async (page) => {
      await page.goto('/my/account');
      await page.getByRole('button', { name: TEXTS.accountSettings.logoutAllSubmit }).click();

      return confirmButton(page, TEXTS.accountSettings.logoutAllConfirmSubmit);
    },
  },
  'useSignUp › useCreateAccountMutation': {
    name: '가입',
    signedOutOnly: true,
    isTargetRequest: matches('POST', ENDPOINTS.auth.signup),
    respond: okWith(mockAccount, 201),
    prepare: async (page) => {
      await page.goto('/auth/sign-up');
      await requiredField(page, TEXTS.labels.nickname).fill('newuser');
      await requiredField(page, TEXTS.labels.email).fill('new@example.com');
      await expect(page.getByText(TEXTS.auth.signup.emailAvailable)).toBeVisible();
      await requiredField(page, TEXTS.labels.password).fill(VALID_PASSWORD);
      await requiredField(page, TEXTS.labels.confirmPassword).fill(VALID_PASSWORD);
      await page.getByRole('checkbox').click();

      return page.getByRole('button', { name: TEXTS.auth.signup.signUp });
    },
  },
  'useUpdateAccount › useUpdateAccountMutation': {
    name: '프로필 수정',
    isTargetRequest: matches('PATCH', ENDPOINTS.auth.account),
    respond: okWith({ ...mockAccount, nickname: 'newnick' }),
    prepare: async (page) => {
      await page.goto('/my/account');
      await requiredField(page, TEXTS.labels.nickname).fill('newnick');
      await expect(page.getByText(TEXTS.mypage.nicknameAvailable)).toBeVisible();

      return page.getByRole('button', { name: TEXTS.mypage.save });
    },
  },
  'useChangePassword › useChangePasswordMutation': {
    name: '비밀번호 변경',
    isTargetRequest: matches('PATCH', '/auth/account/password'),
    respond: okWith(mockLoginResponse),
    prepare: async (page) => {
      await page.goto('/my/account');
      await requiredField(page, TEXTS.labels.currentPassword).fill('OldPass1!');
      await requiredField(page, TEXTS.labels.newPassword).fill(VALID_PASSWORD);
      await requiredField(page, TEXTS.labels.confirmPassword).fill(VALID_PASSWORD);

      return page.getByRole('button', { name: TEXTS.accountSettings.changePasswordSubmit });
    },
  },
  'useRequestPasswordReset › useRequestPasswordResetMutation': {
    name: '비밀번호 재설정 메일 요청',
    signedOutOnly: true,
    isTargetRequest: matches('POST', ENDPOINTS.auth.passwordResetRequest),
    respond: okWith(null),
    prepare: async (page) => {
      await page.goto('/auth/forgot-password');
      await requiredField(page, TEXTS.labels.email).fill('user@example.com');

      return page.getByRole('button', { name: TEXTS.auth.forgotPassword.submit });
    },
  },
  'useConfirmPasswordReset › useConfirmPasswordResetMutation': {
    name: '비밀번호 재설정',
    signedOutOnly: true,
    isTargetRequest: matches('POST', ENDPOINTS.auth.passwordResetConfirm),
    respond: okWith(null),
    prepare: async (page) => {
      await page.goto('/auth/reset-password?token=t');
      await requiredField(page, TEXTS.labels.newPassword).fill(VALID_PASSWORD);
      await requiredField(page, TEXTS.labels.confirmPassword).fill(VALID_PASSWORD);

      return page.getByRole('button', { name: TEXTS.auth.resetPassword.submit });
    },
  },
  'useResendEmailVerification › useRequestEmailVerificationMutation': {
    name: '인증 메일 다시 보내기',
    isTargetRequest: matches('POST', '/auth/email-verification/request'),
    respond: okWith(null),
    prepare: async (page) => {
      await page.route(
        (url) => isApiPath(url, ENDPOINTS.auth.account),
        (route) => route.fulfill({ json: wrapResponse({ ...mockAccount, emailVerified: false }) })
      );
      await page.goto('/my/account');

      return page.getByRole('button', { name: TEXTS.accountSettings.emailVerificationResend });
    },
  },
  'useDeleteAccount › useDeleteAccountMutation': {
    name: '탈퇴',
    isTargetRequest: matches('POST', '/auth/account/deletion'),
    respond: okWith(null),
    prepare: async (page) => {
      await page.goto('/my/account');
      await requiredField(page, TEXTS.labels.password).fill(VALID_PASSWORD);
      await page.getByRole('button', { name: TEXTS.accountSettings.deleteSubmit }).click();

      return confirmButton(page, TEXTS.accountSettings.deleteSubmit);
    },
  },
};

async function pressShortcutTwice(page: Page, input: Locator) {
  await input.focus();
  await page.keyboard.press('ControlOrMeta+Enter');
  await page.keyboard.press('ControlOrMeta+Enter');
}

/** 같은 요청을 버튼 말고 단축키로도 보내는 곳. 막힌 버튼을 거치지 않아 따로 본다 */
const SHORTCUT_CASES: DoublePressCase[] = [
  {
    name: '댓글 등록 - 단축키',
    ...createComment,
    prepare: fillComment,
    pressTwice: pressShortcutTwice,
  },
  {
    name: '댓글 수정 - 단축키',
    ...updateComment,
    prepare: fillCommentEdit,
    pressTwice: pressShortcutTwice,
  },
];

/**
 * 다음 클릭이 처리되자마자 한 번 더 누르게 해 둔다. React Query의 isPending은 setTimeout 뒤에 바뀌는데, 마우스의 두 번째 클릭이 그보다
 * 먼저 오는지는 몇 ms 차이라 될 때도 있고 안 될 때도 있다. 클릭할 때 보낸 메시지는 그 타이머보다 먼저 온다
 */
const pressAgainRightAfterClick = (button: Locator) =>
  button.evaluate((element: HTMLElement) => {
    const { port1, port2 } = new MessageChannel();

    port1.onmessage = () => element.click();
    window.addEventListener('click', () => port2.postMessage(null), { capture: true, once: true });
  });

async function pressMouseTwice(page: Page, button: Locator) {
  // locator.dblclick은 화면이 움직이면 자리를 다시 잡는다. 사람은 같은 자리를 두 번 누르므로 좌표를 정해 두고 마우스로 누른다
  await expect(button).toBeEnabled();
  await button.hover();

  const box = (await button.boundingBox())!;

  await pressAgainRightAfterClick(button);
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
}

/** 화면이 두 번 그려질 만큼 기다린다. 두 번째 요청이 있었다면 그 사이에 나간다 */
const waitForPaint = (page: Page) =>
  page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  );

async function mockScreens(page: Page) {
  await mockAppeals(page);
  await mockCategoryOptions(page);
  await mockPosts(page);
  await mockPostDetail(page);
  await mockRecordPostView(page);
  await mockComments(page);
  await mockBookmarkFolders(page);
  await mockBookmarkFolderPosts(page);
  await mockNicknameAvailability(page);
  await mockEmailAvailability(page);
}

/** 보내는 곳마다 두 번 눌러 요청이 한 번만 나가는지 센다. 응답은 붙잡아 두어 응답 속도가 결과를 바꾸지 않게 한다 */
export function describeDoublePress() {
  signedInTest.describe('두 번 눌러도 요청은 한 번이다', () => {
    for (const target of [...Object.values(SUBMIT_CASES), ...SHORTCUT_CASES]) {
      // has-session 플래그가 있으면 로그인 상태가 된다 - 로그인하지 않은 사례만 auth.fixture를 쓰지 않는다
      const test = target.signedOutOnly ? signedOutTest : signedInTest;

      test(target.name, async ({ page }) => {
        const { held, handle } = holdResponse(target.respond);

        await installCatchAll(page);

        if (!target.signedOutOnly) {
          await mockAuthRefresh(page);
          await mockAccountQuery(page);
        }

        await mockScreens(page);
        await page.route(
          (url) => url.pathname.startsWith('/api/'),
          (route) =>
            target.isTargetRequest(new URL(route.request().url()), route.request().method())
              ? handle(route)
              : route.fallback()
        );

        const button = await target.prepare(page);

        await (target.pressTwice ?? pressMouseTwice)(page, button);
        await expect.poll(() => held.count).toBe(1);
        await waitForPaint(page);
        expect(held.count, '응답을 기다리는 동안').toBe(1);

        // 두 번째가 줄을 서 있다가 첫 응답 뒤에 나갈 수도 있다
        const responded = page.waitForResponse((response) =>
          target.isTargetRequest(new URL(response.url()), response.request().method())
        );

        held.release();
        await responded;
        await waitForPaint(page);
        expect(held.count, '응답을 받은 뒤').toBe(1);
      });
    }
  });
}
