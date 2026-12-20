import { useRef } from 'react';
import { FormProvider } from 'react-hook-form';
import { Camera } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { Spinner } from '@baechan/ui/atoms/spinner';
import { FormInput } from '@baechan/ui/elements/form/FormInput';
import { TooltipWrapper } from '@baechan/ui/elements/TooltipWrapper';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useUpdateAccount } from '@/features/account/update/hooks/useUpdateAccount';
import { useAvailabilityMessage } from '@/shared/hooks/useAvailabilityMessage';
import { UserAvatar } from '@/entities/user/ui/UserAvatar';

export function UpdateAccountForm() {
  const {
    form,
    avatarPreview,
    isUploadingAvatar,
    handleAvatarChange,
    onSubmit,
    isPending,
    isCheckingNickname,
    isNicknameAvailable,
    hasDebounceSettled,
    isDirty,
    account,
  } = useUpdateAccount();
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const nicknameMessage = useAvailabilityMessage({
    isChecking: isCheckingNickname,
    isAvailable: isNicknameAvailable,
    checkingText: TEXTS.mypage.checkingNickname,
    availableText: TEXTS.mypage.nicknameAvailable,
    hintText: TEXTS.mypage.nicknameHint,
  });

  // 오류는 렌더마다 먼저 꺼내 둔다 - 아래 || 사슬 안에서만 읽으면 앞 조건이 참인 동안 읽히지 않아 폼이 오류를
  // 구독하지 않고, 칸을 비울 때 생긴 오류를 풀린 뒤에도 들고 있어 "사용 가능"인데 버튼이 잠겼다
  // (https://react-hook-form.com/docs/useform/formstate Rules의 논리 연산자 주의)
  const nicknameError = form.formState.errors.nickname;

  const isSaveDisabled =
    isPending ||
    !isDirty ||
    !hasDebounceSettled ||
    isCheckingNickname ||
    // 닉네임 형식 오류(길이·문자 규칙)까지 포함해서 막는다 - 중복 체크(hasNicknameError)만
    // 보면 형식 오류일 때는 버튼이 멀쩡해 보이는데 눌러도 RHF가 내부적으로 제출을 막아
    // 아무 반응이 없는 것처럼 보였다.
    !!nicknameError;

  return (
    <FormProvider {...form}>
      <form
        onSubmit={onSubmit}
        className="space-y-6"
        noValidate
        data-pending-grace={isPending && !showPending}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="relative flex">
            <button
              type="button"
              className="relative rounded-full"
              onClick={() => fileInputRef.current?.click()}
              disabled={isPending}
              aria-label={TEXTS.mypage.changeImage}
            >
              <UserAvatar
                image={avatarPreview}
                nickname={account?.nickname}
                size="lg"
                className="text-xl"
              />
              {!isUploadingAvatar && (
                <div className="absolute inset-0 rounded-full bg-bg-overlay/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Camera className="text-fg-on-overlay h-5 w-5" />
                </div>
              )}
            </button>
            {/* 버튼 안에 두면 버튼 이름에 가려 화면 낭독기가 읽지 못한다. 클릭은 아래 버튼으로 지나간다 */}
            {isUploadingAvatar && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-bg-overlay/40">
                <Spinner
                  aria-label={TEXTS.ariaLabels.avatarUploading}
                  className="size-6 text-fg-on-overlay"
                />
              </div>
            )}
          </div>
          <span className="text-sm font-medium">{account?.nickname}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            disabled={isPending}
            onChange={(e) => {
              const file = e.target.files?.[0];

              if (file) {
                handleAvatarChange(file);
              }

              e.target.value = '';
            }}
          />
        </div>

        <FormInput
          name="nickname"
          label={TEXTS.labels.nickname}
          placeholder={TEXTS.placeholders.nickname}
          description={nicknameMessage.description}
          descriptionVariant={nicknameMessage.descriptionVariant}
          enterKeyHint="done"
          disabled={isPending}
          required
        />

        <TooltipWrapper
          content={!isDirty ? TEXTS.validation.noChanges : null}
          disabled={isSaveDisabled}
          className="w-full"
        >
          <Button type="submit" className="w-full h-11" disabled={isSaveDisabled}>
            {showPending ? TEXTS.common.saving : TEXTS.mypage.save}
          </Button>
        </TooltipWrapper>
      </form>
    </FormProvider>
  );
}
