import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@baechan/ui/atoms/card';
import { Button } from '@baechan/ui/atoms/button';
import { useCreatePost } from '@/features/post/create/hooks/useCreatePost';
import { FormProvider } from 'react-hook-form';
import { FormInput } from '@baechan/ui/elements/form/FormInput';
import { FormTextarea } from '@baechan/ui/elements/form/FormTextarea';
import { POST_MEMO_MAX_LENGTH } from '@/entities/post/config/post.contract';
import { FormCheckboxGroup } from '@baechan/ui/elements/form/FormCheckboxGroup';
import { FormCheckbox } from '@baechan/ui/elements/form/FormCheckbox';
import {
  PostCreateBookmarkFolderField,
  type PostCreateBookmarkFolderSelectRenderProps,
} from '@/features/post/create/ui/PostCreateBookmarkFolderField';
import { useCategoryOptions } from '@/entities/category/hooks/useCategoryOptions';
import { TooltipWrapper } from '@baechan/ui/elements/TooltipWrapper';
import { TEXTS } from '@/shared/config/texts';
import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { FormAlert } from '@baechan/ui/elements/FormAlert';
import { LinkPreviewCard } from '@/entities/post/ui/LinkPreviewCard';
import { PostUtil } from '@/entities/post/utils/post.util';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { DESKTOP_MEDIA_QUERY } from '@/shared/config/const';
import { Link } from 'react-router-dom';

// BottomTabBar(h-16 + safe-area)와 동일한 기준으로 그 위에 떠 있는다(useCommentComposer.ts 참고).
const TAB_BAR_RESERVE = 'calc(4rem + env(safe-area-inset-bottom))';
const TOAST_GAP_PX = 8;

interface CreatePostFormProps {
  /** 북마크 폴더 선택 창을 그리는 함수 - 위층(PostSubmitPage)이 넘긴다 (docs/FE-ARCHITECTURE.md §26) */
  renderFolderSelect: (props: PostCreateBookmarkFolderSelectRenderProps) => ReactNode;
}

export function CreatePostForm({ renderFolderSelect }: CreatePostFormProps) {
  const {
    form,
    onSubmit,
    isCreating,
    submitError,
    linkPreview,
    titleValue,
    urlSplitNotice,
    submitButtonRef,
  } = useCreatePost();
  const { categoryOptions } = useCategoryOptions();
  const barRef = useRef<HTMLDivElement>(null);

  const {
    formState: { isDirty, isValid, errors },
  } = form;

  const canSubmit = isDirty && isValid && !isCreating;

  // 모바일 헤더 검색이 열리면 RecentSearchPanel(z-panel)이 화면을 덮는데 이 바도 같은
  // z층이라 DOM 순서만으로 패널 위에 남는다 - useCommentComposer.ts와 동일한 이유로 숨긴다.
  const { isOpen: isMobileSearchOpen } = useBackClosableOverlay('mobileSearchOpen');

  // 이 바가 탭바 위에 떠 있는 동안 토스트가 그 위로 뜨도록 --toast-offset-bottom을 바
  // 높이만큼 키운다(useCommentComposer.ts의 reserveToastSpaceAboveBar와 동일 패턴).
  // 다만 이 바는 데스크톱에서 position:static인 일반 버튼으로 되돌아가 탭바 위에 뜨지
  // 않으므로, matchMedia로 모바일일 때만 오프셋을 올린다(AppLayout.tsx의
  // blockBackgroundDuringMobileSearch와 같은 md 경계 판정).
  useLayoutEffect(
    function reserveToastSpaceAboveBar() {
      const node = barRef.current;

      if (!node) {
        return;
      }

      const desktop = window.matchMedia(DESKTOP_MEDIA_QUERY);

      // 창 너비가 md 경계를 오가는 경우까지 매번 다시 판정한다 - desktop.matches를
      // 안 보고 무조건 재계산하면 데스크톱으로 넓혔을 때도 모바일 값이 남는다.
      function syncOffset() {
        if (desktop.matches || isMobileSearchOpen) {
          document.documentElement.style.removeProperty('--toast-offset-bottom');

          return;
        }

        document.documentElement.style.setProperty(
          '--toast-offset-bottom',
          `calc(${TAB_BAR_RESERVE} + ${node!.offsetHeight + TOAST_GAP_PX}px)`
        );
      }

      syncOffset();

      const observer = new ResizeObserver(syncOffset);

      observer.observe(node);
      desktop.addEventListener('change', syncOffset);

      return () => {
        observer.disconnect();
        desktop.removeEventListener('change', syncOffset);
        document.documentElement.style.removeProperty('--toast-offset-bottom');
      };
    },
    [isMobileSearchOpen]
  );

  return (
    <div className="flex justify-center w-full md:py-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">
            <h1>{TEXTS.post.form.create.title}</h1>
          </CardTitle>
          <CardDescription>
            {TEXTS.post.form.create.description1}
            <br />
            {TEXTS.post.form.create.description2}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormProvider {...form}>
            <form onSubmit={onSubmit} className="space-y-4 md:space-y-6" noValidate>
              {/* 들어오자마자 붙여넣을 수 있게 URL 칸에 포커스한다. iOS는 사용자 제스처 밖의 포커스로
                  키보드를 올리지 않아 모바일에선 칸을 한 번 탭해야 한다(docs/POST.md "작성" 1번) */}
              <FormInput
                name="url"
                label="URL"
                placeholder={TEXTS.post.form.create.urlPlaceholder}
                description={urlSplitNotice}
                autoComplete="off"
                inputMode="url"
                onInput={PostUtil.closeKeyboardAfterLinkPaste}
                autoFocus
                required
              />
              <LinkPreviewCard state={linkPreview} titleOverride={titleValue} reserveSpace />
              <FormInput
                name="title"
                label={TEXTS.post.form.create.titleLabel}
                placeholder={TEXTS.post.form.create.titlePlaceholder}
              />
              <FormTextarea
                name="memo"
                label={TEXTS.post.form.create.memoLabel}
                placeholder={TEXTS.post.form.create.memoPlaceholder}
                description={TEXTS.post.form.create.memoDescription}
                maxCount={POST_MEMO_MAX_LENGTH}
              />
              <FormCheckboxGroup
                name="categoryIds"
                label={TEXTS.post.form.create.categoryLabel}
                options={categoryOptions}
              />

              <PostCreateBookmarkFolderField renderFolderSelect={renderFolderSelect} />

              <div className="pt-2">
                <FormCheckbox
                  name="isPrivate"
                  label={TEXTS.post.form.create.privateLabel}
                  description={TEXTS.post.form.create.privateDescription}
                />
              </div>

              <div
                ref={barRef}
                className={cn(
                  'fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-panel flex flex-col gap-2 border-t bg-bg-layer-basement px-4 py-2',
                  'md:static md:border-0 md:bg-transparent md:p-0',
                  isMobileSearchOpen && 'hidden'
                )}
              >
                {submitError && (
                  <FormAlert>
                    {submitError.message}
                    {submitError.action === 'checkFeed' && (
                      <>
                        {' '}
                        <Link to={ROUTES_PATHS.POST.ROOT} className="underline underline-offset-2">
                          {TEXTS.messages.error.postSubmit.checkFeed}
                        </Link>
                      </>
                    )}
                  </FormAlert>
                )}
                <TooltipWrapper
                  content={
                    !isDirty
                      ? TEXTS.validation.urlRequired
                      : !isValid
                        ? (errors.url?.message ??
                          errors.folderIds?.message ??
                          errors.memo?.message ??
                          TEXTS.validation.urlFormat)
                        : null
                  }
                  disabled={!canSubmit}
                  className="w-full"
                >
                  <Button
                    ref={submitButtonRef}
                    className="w-full h-11 text-base"
                    disabled={!canSubmit}
                  >
                    {isCreating ? TEXTS.common.submitting : TEXTS.post.form.create.submit}
                  </Button>
                </TooltipWrapper>
              </div>
            </form>
          </FormProvider>
        </CardContent>
      </Card>
    </div>
  );
}
