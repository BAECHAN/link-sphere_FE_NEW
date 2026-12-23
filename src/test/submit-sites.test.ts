import { describe, expect, it } from 'vitest';
import { SUBMIT_SITES, type SubmitSite } from '@/test/submit-sites';

/**
 * 타입 테스트 — 실행하지 않고 `pnpm type-check`가 검사한다. 이름 하나라도 타입이 `string`으로 넓어지면 "Unused directive"로
 * 실패한다. 넓어지면 새로 보내는 곳의 사례를 e2e/double-press.cases.ts에 빠뜨려도 타입 오류가 나지 않는다.
 */
// @ts-expect-error -- 목록에 없는 이름
export const unknownSite: SubmitSite = 'useNoSuchHook › useNoSuchMutation';

/** 두 번 눌러 보지 않는 곳과 그 이유 */
const NOT_PRESSED_TWICE: Record<string, string> = {
  'useLikePost › useLikePostMutation':
    '누를 때마다 뒤집는 버튼이라 두 번째 클릭은 ToggleButton이 무시하고, 요청은 "이 상태로"를 보내 여러 번 가도 결과가 같다',
  'useLikeComment › useLikeCommentMutation': '글 좋아요와 같다',
  'useFolderActions › useSetBookmarkFolderPinMutation':
    '요청이 "고정" 또는 "고정 해제"를 보내 여러 번 가도 결과가 같다',
  'useBookmarkFolders › useBookmarkPostMutation':
    '요청이 "북마크함" 또는 "북마크 안 함"을 보내 여러 번 가도 결과가 같다',
  'useBookmarkFolders › useAddBookmarkFolderMutation': '이미 담긴 폴더에 또 담아도 결과가 같다',
  'useBookmarkFolders › useRemoveBookmarkFolderMutation': '이미 뺀 폴더에서 또 빼도 결과가 같다',
  'useBookmarkFolders › useClearBookmarkFoldersMutation':
    '이미 미분류인 글을 또 미분류로 보내도 결과가 같다',
  'useMarkNotificationsSeen › useMarkNotificationsSeenMutation':
    '버튼이 아니라 목록이 보이면 보내고, 이미 본 알림을 또 보내도 결과가 같다',
  'useReadListedNotifications › useMarkNotificationsReadMutation':
    '버튼이 아니라 댓글이 보이면 보내고, 이미 읽은 알림을 또 보내도 결과가 같다',
  'useNotificationList › useMarkNotificationsReadMutation':
    '이미 읽은 알림을 또 읽음으로 보내도 결과가 같다',
  'useConfirmEmailVerification › useConfirmEmailVerificationMutation':
    '누르는 버튼이 없다. 메일의 링크로 화면을 열면 한 번 보낸다',
  'useAuth › useLoginMutation': '부르는 화면이 없다. 로그인 화면은 useLogin을 쓴다',
};

const SOURCES = import.meta.glob<string>(
  ['/src/**/*.{ts,tsx}', '!/src/entities/**/api/**', '!/src/test/**', '!/src/**/*.test.{ts,tsx}'],
  { eager: true, query: '?raw', import: 'default' }
);

/** 화면 쪽 코드가 쓰기 요청 훅(use…Mutation)을 부르는 곳. 이름은 `파일 › 훅`이다 */
function findSubmitSites() {
  return Object.entries(SOURCES).flatMap(([path, source]) => {
    const file = path.replace(/^.*\/|\.tsx?$/g, '');

    return [...source.matchAll(/\b(use\w*Mutation)(?:<[^()]*>)?\(/g)].map(
      ([, hook]) => `${file} › ${hook}`
    );
  });
}

// 새로 보내는 곳을 더하면서 두 번 눌렀을 때를 정하지 않으면 여기서 걸린다(docs/FE-ARCHITECTURE.md §31)
describe('쓰기 요청을 보내는 곳', () => {
  it('두 번 눌러 볼 목록이나 이유 표에 모두 있고, 없어진 곳은 남아 있지 않다', () => {
    const listed = [...SUBMIT_SITES, ...Object.keys(NOT_PRESSED_TWICE)];

    expect(
      [...new Set(findSubmitSites())].sort(),
      '새로 보내는 곳은 src/test/submit-sites.ts에 적고 e2e/double-press.cases.ts에 누르는 법을 더한다. 두 번 가도 되면 이 파일의 NOT_PRESSED_TWICE에 이유를 적는다(docs/FE-ARCHITECTURE.md §31)'
    ).toEqual(listed.sort());
  });
});
