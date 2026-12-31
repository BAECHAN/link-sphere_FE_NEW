/**
 * 두 번 눌러도 요청이 한 번만 나가야 하는 곳. `화면 쪽 파일 › 쓰기 요청 훅`으로 적는다. e2e/double-press.cases.ts가 여기 적힌 곳을
 * 실제 브라우저에서 두 번 누르고, src/test/submit-sites.test.ts가 빠뜨린 곳을 찾는다. 두 테스트가 함께 읽어 파일을 나눴다.
 */
export const SUBMIT_SITES = [
  'useCreatePost › useCreatePostMutation',
  'useUpdatePost › useUpdatePostMutation',
  'useDeletePost › useDeletePostMutation',
  'usePostCard › useUpdatePostVisibilityMutation',
  'usePostMemoForm › useUpdatePostMemoMutation',
  'useAppealForm › useCreateAppealMutation',
  'useReportForm › useCreateReportMutation',
  'useCreateComment › useCreateCommentMutation',
  'useCreateComment › useCreateReplyMutation',
  'useUpdateComment › useUpdateCommentMutation',
  'useDeleteComment › useDeleteCommentMutation',
  'useCreateFolderForm › useCreateBookmarkFolderMutation',
  'useNewFolderInput › useCreateBookmarkFolderMutation',
  'useRenameBookmarkFolder › useUpdateBookmarkFolderMutation',
  'useFolderActions › useDeleteBookmarkFolderMutation',
  'useLogin › useLoginMutation',
  'useAuth › useLogoutMutation',
  'useLogoutAll › useLogoutAllMutation',
  'useSignUp › useCreateAccountMutation',
  'useUpdateAccount › useUpdateAccountMutation',
  'useChangePassword › useChangePasswordMutation',
  'useRequestPasswordReset › useRequestPasswordResetMutation',
  'useConfirmPasswordReset › useConfirmPasswordResetMutation',
  'useResendEmailVerification › useRequestEmailVerificationMutation',
  'useDeleteAccount › useDeleteAccountMutation',
] as const;

export type SubmitSite = (typeof SUBMIT_SITES)[number];
