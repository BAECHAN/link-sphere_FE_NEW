import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@baechan/ui/atoms/card';
import { Button } from '@baechan/ui/atoms/button';
import { FormProvider } from 'react-hook-form';
import { FormInput } from '@baechan/ui/elements/form/FormInput';
import { FormTextarea } from '@baechan/ui/elements/form/FormTextarea';
import { POST_MEMO_MAX_LENGTH } from '@/entities/post/config/post.contract';
import { FormCheckboxGroup } from '@baechan/ui/elements/form/FormCheckboxGroup';
import { FormCheckbox } from '@baechan/ui/elements/form/FormCheckbox';
import { useCategoryOptions } from '@/entities/category/hooks/useCategoryOptions';
import { useUpdatePost } from '@/features/post/update/hooks/useUpdatePost';
import { CenteredSpinner } from '@baechan/ui/elements/CenteredSpinner';
import { TooltipWrapper } from '@baechan/ui/elements/TooltipWrapper';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { FormAlert } from '@baechan/ui/elements/FormAlert';
import { LinkPreviewCard } from '@/entities/post/ui/LinkPreviewCard';
import { PostUtil } from '@/entities/post/utils/post.util';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { Link } from 'react-router-dom';

interface UpdatePostFormProps {
  postId: string;
}

export function UpdatePostForm({ postId }: UpdatePostFormProps) {
  const {
    form,
    isLoading,
    isUpdating,
    onSubmit,
    submitError,
    linkPreview,
    titleValue,
    showUrlChangedNotice,
    showTitleClearedNotice,
    urlSplitNotice,
    submitButtonRef,
  } = useUpdatePost(postId);
  const showPending = useDelayedLoading(isUpdating, MUTATION_PROGRESS_DELAY_MS);
  const { categoryOptions } = useCategoryOptions();

  const {
    formState: { isDirty, isValid },
  } = form;

  const canSubmit = isDirty && isValid && !isUpdating;

  if (isLoading) {
    return <CenteredSpinner />;
  }

  return (
    <div className="flex justify-center w-full md:py-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">
            <h1>{TEXTS.post.form.update.title}</h1>
          </CardTitle>
          <CardDescription>{TEXTS.post.form.update.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <FormProvider {...form}>
            <form onSubmit={onSubmit} className="space-y-4 md:space-y-6" noValidate>
              <FormInput
                name="url"
                label={TEXTS.post.form.update.urlLabel}
                placeholder={TEXTS.post.form.update.urlPlaceholder}
                // 공유 문구를 나눴으면 그 안내가 먼저다 - 제목을 앞 글자로 채우면 "제목을 다시 가져와요"가 맞지 않는다
                description={
                  urlSplitNotice ??
                  (showUrlChangedNotice ? TEXTS.post.form.update.urlChangedNotice : undefined)
                }
                autoComplete="off"
                inputMode="url"
                onInput={PostUtil.closeKeyboardAfterLinkPaste}
                required
              />
              <LinkPreviewCard state={linkPreview} titleOverride={titleValue} />
              <FormInput
                name="title"
                label={TEXTS.post.form.update.titleLabel}
                placeholder={TEXTS.post.form.update.titlePlaceholder}
                description={
                  showTitleClearedNotice ? TEXTS.post.form.update.titleClearedNotice : undefined
                }
              />
              <FormTextarea
                name="memo"
                label={TEXTS.post.form.update.memoLabel}
                placeholder={TEXTS.post.form.update.memoPlaceholder}
                description={TEXTS.post.form.update.memoDescription}
                maxCount={POST_MEMO_MAX_LENGTH}
              />
              <FormCheckboxGroup
                name="categoryIds"
                label={TEXTS.post.form.update.categoryLabel}
                options={categoryOptions}
              />

              <div className="pt-2">
                <FormCheckbox
                  name="isPrivate"
                  label={TEXTS.post.form.update.privateLabel}
                  description={TEXTS.post.form.update.privateDescription}
                />
              </div>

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
                content={!isDirty ? TEXTS.validation.noChanges : null}
                disabled={!canSubmit}
                className="w-full"
              >
                <Button
                  ref={submitButtonRef}
                  className="w-full h-11 text-base"
                  disabled={!canSubmit}
                  data-pending-grace={isUpdating && !showPending}
                >
                  {showPending ? TEXTS.common.updating : TEXTS.post.form.update.update}
                </Button>
              </TooltipWrapper>
            </form>
          </FormProvider>
        </CardContent>
      </Card>
    </div>
  );
}
