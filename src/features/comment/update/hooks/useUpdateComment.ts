import { type BaseSyntheticEvent, useEffect, useId, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthGuard } from '@/entities/auth/hooks/useAuthGuard';
import { useSignedOutNotice } from '@/entities/auth/hooks/useSignedOutNotice';
import { useAccount } from '@/entities/account/hooks/useAccount';
import { useUpdateCommentMutation } from '@/entities/comment/api/comment.queries';
import { Comment, commentContentFormSchema } from '@/entities/comment/model/comment.schema';
import { CommentUtil } from '@/entities/comment/utils/comment.util';
import {
  MAX_COMMENT_CONTENT_BYTES,
  MAX_COMMENT_PAYLOAD_BYTES,
} from '@/entities/comment/config/comment.const';
import { MAX_COMMENT_IMAGES } from '@/entities/comment/config/comment.contract';
import { useImageAttachments } from '@/shared/image/useImageAttachments';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { useHasLeftPage } from '@/shared/hooks/useHasLeftPage';
import { startImageUpload } from '@/shared/image/uploadImageAndGetUrl';
import { TextUtil } from '@/shared/utils/text.util';
import { useAuthStore } from '@/shared/store/auth.store';
import { TEXTS } from '@/shared/config/texts';
import { toast } from '@baechan/ui/lib/toast/toast';
import { showNoticeToast } from '@baechan/ui/lib/toast/NoticeToast';
import { ErrorUtil } from '@/shared/utils/error.util';

type FormValues = { content: string };

interface UseUpdateCommentOptions {
  comment: Comment;
  postId: string;
  onSuccess?: () => void;
}

function getCommentUpdateSubmitError(
  content: string,
  editImages: File[],
  existingImageUrls: string[]
): string | null {
  if (!content.trim() && editImages.length === 0 && existingImageUrls.length === 0) {
    return TEXTS.validation.commentRequired;
  }

  // content 원본 바이트만 보는 zod 체크로는 못 잡는 경우의 안전망 - 줄바꿈이 많으면
  // JSON 이스케이프로, 이미지가 많으면 URL 길이로 실제 전송량이 늘어나 WAF의 8,192바이트
  // 벽을 넘을 수 있다. 그러면 앱 에러 처리를 못 타는 403 HTML을 그대로 받는다.
  if (
    CommentUtil.estimateCommentPayloadBytes(content, existingImageUrls, editImages.length) >
    MAX_COMMENT_PAYLOAD_BYTES
  ) {
    return TEXTS.validation.commentPayloadTooLarge;
  }

  return null;
}

export function useUpdateComment({ comment, postId, onSuccess }: UseUpdateCommentOptions) {
  const { mutateAsync: updateComment, isPending: isUpdating } = useUpdateCommentMutation(postId);
  const submittingRef = useRef(false);
  const guard = useAuthGuard();
  const { account } = useAccount();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // 편집 세션은 컴포넌트 마운트~언마운트 동안만 유지되므로, 시작 시점 스냅샷은 한 번만 계산한다.
  const [initialSnapshot] = useState(() => TextUtil.splitContentImages(comment.content));
  const [existingImageUrls, setExistingImageUrls] = useState(initialSnapshot.imageUrls);

  const form = useForm<FormValues>({
    resolver: zodResolver(commentContentFormSchema),
    defaultValues: { content: initialSnapshot.text },
  });

  const { subscribe, formState, control } = form;
  const contentValue = useWatch({ control, name: 'content' });

  // 수정 실패 원인 안내 - 버튼 위 FormAlert에 남고, 입력·첨부를 고치거나 다시 제출하면 지운다
  const [failureMessage, setFailureMessage] = useState<string | null>(null);

  // 요청이 도는 사이 수정 폼을 닫거나 다른 화면으로 떠나면 안내를 띄울 자리가 없다 - 그때만 토스트로 대신 알린다.
  // 떠나는 중 다음 화면을 불러오는 동안엔 폼이 아직 마운트돼 있어 경로까지 본다
  const hasLeftPage = useHasLeftPage();

  useEffect(
    function clearFailureOnEdit() {
      // watch(콜백) 대신 subscribe를 쓴다 - useCreatePost.ts의 clearSubmitErrorsOnEdit 주석 참고
      return subscribe({ formState: { values: true }, callback: () => setFailureMessage(null) });
    },
    [subscribe]
  );

  const {
    images: editImages,
    imagePreviewUrls: pastedPreviewUrls,
    isDraggingOver,
    addFiles,
    handlePaste,
    handleDrop,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    clearImage: clearPastedImage,
    discardAllImages,
    imageStatuses: pastedImageStatuses,
    rejectedImage,
  } = useImageAttachments({
    maxCount: MAX_COMMENT_IMAGES,
    reservedCount: existingImageUrls.length,
    isSaving: isUpdating,
    onFilesAdded: (files) => {
      // 첨부를 바꾸면 이전 실패 안내를 지운다 - 파일이 검증에 걸려 들어가지 않았으면 고친 게 없으니 남긴다
      setFailureMessage(null);

      // 글을 고치는 동안 올리기와 검사를 끝내 둔다(useCreateComment.ts와 같은 조건)
      if (isAuthenticated && account && account.emailVerified !== false) {
        files.forEach((file) => startImageUpload(file));
      }
    },
  });

  const rejectedImageMessage = CommentUtil.resolveRejectedImageMessage(
    rejectedImage,
    { count: editImages.length, existingCount: existingImageUrls.length },
    'update'
  );

  // 이미지를 빼도 이전 실패 안내를 지운다(넣는 쪽은 위 onFilesAdded)
  function clearingFailure<Args extends unknown[], Result>(handler: (...args: Args) => Result) {
    return (...args: Args): Result => {
      setFailureMessage(null);

      return handler(...args);
    };
  }

  const imagePreviewUrls = [...existingImageUrls, ...pastedPreviewUrls];
  const imageStatuses = [...existingImageUrls.map(() => undefined), ...pastedImageStatuses];

  const clearImage = clearingFailure((index: number) => {
    if (index < existingImageUrls.length) {
      setExistingImageUrls((prev) => prev.filter((_, i) => i !== index));
    } else {
      clearPastedImage(index - existingImageUrls.length);
    }
  });

  const isDirty =
    formState.isDirty ||
    editImages.length > 0 ||
    existingImageUrls.length !== initialSnapshot.imageUrls.length;

  const unsavedChangesKey = `comment-update:${comment.id}`;

  useUnsavedChanges(unsavedChangesKey, isDirty);
  const signedOutNotice = useSignedOutNotice(isDirty);

  async function submitUpdate(data: FormValues) {
    const content = (data.content || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    const submitError = getCommentUpdateSubmitError(content, editImages, existingImageUrls);

    if (submitError) {
      toast.error(submitError);

      return;
    }

    setFailureMessage(null);

    // 거절된 이미지는 다시 올려도 거절된다 - 이유는 이미 버튼 위에 있다(아래 failureMessage)
    if (rejectedImageMessage) {
      return;
    }

    // mutate 콜백 대신 mutateAsync를 기다린다 - mutate 콜백은 요청 도중 폼이 언마운트되면 호출되지
    // 않는데, 전역 토스트를 꺼둔(manualErrorHandling) 지금은 그러면 실패가 조용히 묻힌다.
    try {
      await updateComment({
        commentId: comment.id,
        content,
        images: editImages,
        existingImages: existingImageUrls,
      });
    } catch (error) {
      // 요청하는 사이 로그인이 만료됐다(ErrorUtil.isSessionExpired) - 풀린 뒤에 누르면 가드가 먼저 막아 여기 오지 않는다.
      // 다시 로그인하라는 안내는 로그인 창이, 폼 안 안내는 useSignedOutNotice가 맡는다. 고친 내용은 그대로 남는다
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      const message = CommentUtil.resolveSubmitError(error, 'update');

      // 떠난 화면에는 고친 내용이 남지 않는다 - 닫을 때까지 남는 토스트가 유일한 안내다
      if (hasLeftPage()) {
        showNoticeToast({
          variant: 'error',
          id: `left-page-failure:${unsavedChangesKey}`,
          title: ErrorUtil.resolveFailureMessage(
            error,
            TEXTS.messages.error.leftPageFailure.commentUpdateTitle,
            TEXTS.messages.error.leftPageFailure.outcomeUnknownTitle
          ),
          description: CommentUtil.toLeftFormFailureDescription(message, 'update'),
        });
      } else {
        // 오류 번호는 여기서만 붙인다 - useCreateComment.ts와 같은 이유
        setFailureMessage(ErrorUtil.withErrorReference(message, error));
      }

      return;
    }

    onSuccess?.();
  }

  // useCreatePost.ts와 같은 이유 - 로그인이 풀린 채 눌렀으면 보내지 않고 로그인 창을 연다
  const submitForm = form.handleSubmit(
    async (data: FormValues) => {
      let submitting: Promise<void> | undefined;

      guard(() => {
        submitting = submitUpdate(data);
      });

      await submitting;
    },
    () => {
      // zod가 막은 경우(길이 초과) - 없으면 제출이 아무 반응 없이 삼켜진다.
      toast.error(TEXTS.validation.commentContentTooLong);
    }
  );

  // ⌘/Ctrl+Enter는 막힌 저장 버튼을 거치지 않고, isUpdating은 다시 그려져야 바뀐다 - 바로 바뀌는 값으로 두 번째를 막는다
  const onSubmit = async (event?: BaseSyntheticEvent) => {
    event?.preventDefault();

    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    try {
      await submitForm(event);
    } finally {
      submittingRef.current = false;
    }
  };

  const isOverLimit = TextUtil.getUtf8ByteLength(contentValue) > MAX_COMMENT_CONTENT_BYTES;
  // 입력칸 아래 글자 수 - useCreateComment.ts와 같다. 본문에서 이미지 줄을 뗀 텍스트만 센다(상한 규칙도 같다)
  const contentLength = CommentUtil.countHangulEquivalentChars(contentValue);
  const contentErrorId = useId();
  const contentCountId = useId();

  // 길이 초과는 버튼을 막지 않는다 - 비활성 버튼은 클릭 이벤트 자체가 안 먹어서 onSubmit의
  // zod 검증(→ 초과 안내 토스트)이 실행될 기회조차 없어진다. 실제 제출은 zod가 막는다.
  const canSubmit =
    (!!contentValue.trim() || editImages.length > 0 || existingImageUrls.length > 0) && !isUpdating;

  return {
    form,
    onSubmit,
    contentValue,
    isUpdating,
    canSubmit,
    isOverLimit,
    contentLength,
    contentErrorId,
    contentCountId,
    // 로그인이 풀린 채 남아 있으면 그 안내가 먼저다(useCreatePost.ts와 같은 이유)
    failureMessage: signedOutNotice ?? failureMessage ?? rejectedImageMessage,
    imagePreviewUrls,
    imageStatuses,
    isDraggingOver,
    addFiles,
    handlePaste,
    handleDrop,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    clearImage,
    discardAllImages,
  };
}
