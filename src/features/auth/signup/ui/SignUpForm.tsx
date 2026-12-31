import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@baechan/ui/atoms/card';
import { Button } from '@baechan/ui/atoms/button';
import { FeaturedIcon } from '@baechan/ui/atoms/featured-icon';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { FormProvider } from 'react-hook-form';
import { useSignUp } from '@/features/auth/signup/hooks/useSignUp';
import { GuidelinesAgreementField } from '@/features/auth/signup/ui/GuidelinesAgreementField';
import { useAvailabilityMessage } from '@/shared/hooks/useAvailabilityMessage';
import { FormInput } from '@baechan/ui/elements/form/FormInput';
import { FormInputPassword } from '@baechan/ui/elements/form/FormInputPassword';
import { PasswordFieldNotice } from '@/entities/auth/ui/PasswordFieldNotice';
import { PasswordRequirementList } from '@/entities/auth/ui/PasswordRequirementList';
import { PasswordConfirmMessage } from '@/entities/auth/ui/PasswordConfirmMessage';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';

export const SignUpForm = () => {
  const {
    form,
    onSubmit,
    isPending,
    isSubmitted,
    emailCheck,
    nicknameCheck,
    passwordFeedback,
    isSubmitDisabled,
    onLoginLinkClick,
    loginLinkState,
    postSignupLoginState,
  } = useSignUp();
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  const emailMessage = useAvailabilityMessage({
    isChecking: emailCheck.isChecking,
    isAvailable: emailCheck.isAvailable,
    checkingText: TEXTS.auth.signup.checking,
    availableText: TEXTS.auth.signup.emailAvailable,
    hintText: TEXTS.auth.signup.emailHint,
  });
  const nicknameMessage = useAvailabilityMessage({
    isChecking: nicknameCheck.isChecking,
    isAvailable: nicknameCheck.isAvailable,
    checkingText: TEXTS.auth.signup.checking,
    availableText: TEXTS.auth.signup.nicknameAvailable,
    hintText: TEXTS.auth.signup.nicknameHint,
  });

  return (
    <div className="flex h-[calc(100vh-var(--navbar-height))] items-center justify-center px-4">
      <Card
        // eslint-disable-next-line custom-tailwind/semantic-color-kind -- 인증 카드 테두리는 보조 글자색을 옅게 깔아 쓴다(선 색이 아니라 값을 지키려고 글자 색을 둔다)
        className="w-full max-w-md shadow-s4 border-fg-neutral-muted/10 gap-4"
      >
        <CardHeader className="text-center space-y-3">
          {isSubmitted ? (
            <>
              <FeaturedIcon icon={CheckCircle2} variant="success" className="mx-auto mb-1" />
              <CardTitle>
                <h1>{TEXTS.auth.signup.checkEmailTitle}</h1>
              </CardTitle>
              <CardDescription>
                <SentenceText>{TEXTS.auth.signup.checkEmailDescription}</SentenceText>
              </CardDescription>
            </>
          ) : (
            <>
              <Link
                to={ROUTES_PATHS.POST.ROOT}
                // eslint-disable-next-line custom-tailwind/no-raw-title -- 브랜드 워드마크, 제목 역할 토큰 대상 아님
                className="font-bold text-3xl tracking-tight hover:opacity-80 transition-opacity"
              >
                {TEXTS.nav.brand}
              </Link>
              <CardTitle>
                <h1>{TEXTS.auth.signup.title}</h1>
              </CardTitle>
              <CardDescription>{TEXTS.auth.signup.subtitle}</CardDescription>
            </>
          )}
        </CardHeader>
        {!isSubmitted && (
          <CardContent>
            <FormProvider {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
                noValidate
                data-pending-grace={isPending && !showPending}
              >
                <FormInput
                  name="nickname"
                  label={TEXTS.labels.nickname}
                  type="text"
                  placeholder={TEXTS.placeholders.nickname}
                  required
                  disabled={isPending}
                  description={nicknameMessage.description}
                  descriptionVariant={nicknameMessage.descriptionVariant}
                />
                <FormInput
                  name="email"
                  label={TEXTS.labels.email}
                  type="email"
                  placeholder={TEXTS.placeholders.email}
                  required
                  disabled={isPending}
                  description={emailMessage.description}
                  descriptionVariant={emailMessage.descriptionVariant}
                />
                <FormInputPassword
                  name="password"
                  label={TEXTS.labels.password}
                  required
                  disabled={isPending}
                  placeholder={TEXTS.placeholders.password}
                  {...passwordFeedback.passwordInputProps}
                  belowInput={
                    <>
                      <PasswordFieldNotice {...passwordFeedback.passwordNoticeProps} />
                      <PasswordRequirementList {...passwordFeedback.requirementListProps} />
                    </>
                  }
                />
                <FormInputPassword
                  name="confirmPassword"
                  label={TEXTS.labels.confirmPassword}
                  required
                  disabled={isPending}
                  placeholder={TEXTS.placeholders.confirmPassword}
                  {...passwordFeedback.confirmInputProps}
                  belowInput={
                    <>
                      <PasswordFieldNotice {...passwordFeedback.confirmNoticeProps} />
                      <PasswordConfirmMessage {...passwordFeedback.confirmMessageProps} />
                    </>
                  }
                />
                <GuidelinesAgreementField disabled={isPending} />
                <Button className="w-full h-11" disabled={isSubmitDisabled}>
                  {showPending ? TEXTS.auth.signup.signingUp : TEXTS.auth.signup.signUp}
                </Button>
              </form>
            </FormProvider>
          </CardContent>
        )}
        <CardFooter className="flex flex-col items-stretch space-y-4">
          {isSubmitted ? (
            <Button asChild className="w-full h-11">
              <Link to={ROUTES_PATHS.AUTH.LOGIN} state={postSignupLoginState}>
                {TEXTS.auth.signup.goToLogin}
              </Link>
            </Button>
          ) : (
            <div className="text-sm text-center text-fg-neutral-muted">
              {TEXTS.auth.signup.alreadyAccount}{' '}
              <Link
                to={ROUTES_PATHS.AUTH.LOGIN}
                state={loginLinkState}
                onClick={onLoginLinkClick}
                className="text-fg-brand hover:underline font-medium"
              >
                {TEXTS.auth.signup.signIn}
              </Link>
            </div>
          )}
        </CardFooter>
      </Card>
    </div>
  );
};
