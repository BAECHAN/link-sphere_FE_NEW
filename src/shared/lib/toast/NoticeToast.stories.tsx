import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sparkles } from 'lucide-react';
import { useEffect } from 'react';
import { expect, within } from 'storybook/test';
import { Button } from '@baechan/ui/atoms/button';
import { Toaster } from '@baechan/ui/atoms/sonner';
import { toast } from '@baechan/ui/lib/toast/toast';
import { TEXTS } from '@/shared/config/texts';
import { showNoticeToast } from '@/shared/lib/toast/NoticeToast';

const meta = {
  title: 'Shared/Lib/Toast/NoticeToast',
  component: Toaster,
  parameters: {
    // 스토리마다 iframe으로 그려 토스트 저장소를 나눈다 - 이유와 높이는 공용 UI 패키지의 sonner.stories.tsx와 같다
    docs: { story: { inline: false, height: '480px' } },
  },
} satisfies Meta<typeof Toaster>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

interface ToastSample {
  label: string;
  show: () => void;
}

function ToastSamples({ samples }: { samples: ToastSample[] }) {
  return (
    <div className="flex flex-col gap-2 pointer-events-auto">
      <Toaster />
      <div className="flex flex-wrap gap-2">
        {samples.map(({ label, show }) => (
          <Button key={label} variant="outline" onClick={show}>
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}

const logAction = (label: string) => ({ label, onClick: () => console.log(label) });

const NOTICE = {
  errorTitle: '저장하지 못했어요',
  warningTitle: '저장 공간이 거의 찼어요',
  successTitle: '저장했어요',
  infoTitle: '새 버전이 있어요',
  description: '무슨 일이 있었는지 설명하는 문장이에요. 다음에 할 일을 알려주는 문장이에요.',
  action: '다시 시도',
};

const NOTICE_ON_OPEN_ID = 'notice-on-open';

function NoticeOnOpen() {
  useEffect(() => {
    showNoticeToast({
      variant: 'error',
      id: NOTICE_ON_OPEN_ID,
      title: NOTICE.errorTitle,
      description: NOTICE.description,
      action: logAction(NOTICE.action),
    });

    // 오류 토스트는 저절로 사라지지 않아, 닫지 않으면 이어서 여는 스토리에도 남는다
    return () => {
      toast.dismiss(NOTICE_ON_OPEN_ID);
    };
  }, []);

  return <Toaster />;
}

// 문서 맨 위의 미리보기 - 누르지 않아도 어떤 모습인지 보이게 열리자마자 띄운다
export const Default: Story = {
  render: () => <NoticeOnOpen />,
  play: async () => {
    await expect(await within(document.body).findByText(NOTICE.errorTitle)).toBeInTheDocument();
  },
};

// 줄바꿈 견본의 설명 - 문장 조각마다 위치를 재려고 문장을 따로 둔다
const SHORT_SENTENCES = ['연결이 끊겼어요.', '다시 시도해주세요.'] as const;
const LONG_SENTENCES = [
  '무슨 일이 있었는지 설명하는 문장이에요.',
  '다음에 할 일을 알려주는 문장이에요.',
] as const;

// 안내 토스트(NoticeToast.tsx) - 제목은 종류의 색, 설명은 본문색, 버튼은 설명 아래 오른쪽이다.
// 오류·경고는 닫을 때까지 남고 성공·안내는 저절로 사라진다. 아이콘은 종류의 기본값 대신 다른 것을 넣을 수 있다
const NOTICES: ToastSample[] = [
  {
    label: '오류',
    show: () =>
      showNoticeToast({
        variant: 'error',
        title: NOTICE.errorTitle,
        description: NOTICE.description,
        action: logAction(NOTICE.action),
      }),
  },
  {
    label: '경고',
    show: () =>
      showNoticeToast({
        variant: 'warning',
        title: NOTICE.warningTitle,
        description: NOTICE.description,
        action: logAction(NOTICE.action),
      }),
  },
  {
    label: '성공',
    show: () =>
      showNoticeToast({
        variant: 'success',
        title: NOTICE.successTitle,
        description: NOTICE.description,
        action: logAction(NOTICE.action),
      }),
  },
  {
    label: '안내',
    show: () =>
      showNoticeToast({
        variant: 'info',
        title: NOTICE.infoTitle,
        description: NOTICE.description,
        action: logAction(NOTICE.action),
      }),
  },
  {
    label: '아이콘 교체',
    show: () =>
      showNoticeToast({
        variant: 'info',
        title: NOTICE.infoTitle,
        description: NOTICE.description,
        icon: <Sparkles className="size-5" aria-hidden />,
        action: logAction(NOTICE.action),
      }),
  },
  {
    label: '버튼 없음',
    show: () =>
      showNoticeToast({
        variant: 'error',
        title: NOTICE.errorTitle,
        description: NOTICE.description,
      }),
  },
];

export const Notice: Story = {
  render: () => <ToastSamples samples={NOTICES} />,
};

// 설명은 문장 조각으로 그린다(NoticeToast.tsx) - 한 줄에 다 들어가면 그대로 한 줄(첫 버튼), 안 들어가면 문장 앞에서
// 줄이 바뀐다(둘째 버튼)
const DESCRIPTION_LINE_BREAKS: ToastSample[] = [
  {
    label: '짧은 두 문장 설명',
    show: () =>
      showNoticeToast({
        variant: 'error',
        title: NOTICE.errorTitle,
        description: SHORT_SENTENCES.join(' '),
      }),
  },
  {
    label: '긴 두 문장 설명',
    show: () =>
      showNoticeToast({
        variant: 'error',
        title: NOTICE.errorTitle,
        description: LONG_SENTENCES.join(' '),
      }),
  },
];

export const DescriptionLineBreak: Story = {
  render: () => <ToastSamples samples={DESCRIPTION_LINE_BREAKS} />,
  // 스토리 테스트 화면(414px)의 토스트 설명 폭에 짧은 두 문장은 다 들어가고 긴 두 문장은 안 들어간다.
  // 띄운 직후 맨 앞 토스트를 잰다 - 뒤로 밀린 토스트는 sonner가 줄여 그린다
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);

    await userEvent.click(canvas.getByRole('button', { name: '짧은 두 문장 설명' }));

    const shortFirst = await body.findByText(SHORT_SENTENCES[0]);
    const shortSecond = body.getByText(SHORT_SENTENCES[1]);

    await expect(shortSecond.getBoundingClientRect().top).toBeCloseTo(
      shortFirst.getBoundingClientRect().top,
      0
    );

    await userEvent.click(canvas.getByRole('button', { name: '긴 두 문장 설명' }));

    const longFirst = await body.findByText(LONG_SENTENCES[0]);
    const longSecond = body.getByText(LONG_SENTENCES[1]);

    await expect(longSecond.getBoundingClientRect().top).toBeGreaterThan(
      longFirst.getBoundingClientRect().top
    );
    await expect(longSecond.getBoundingClientRect().left).toBeCloseTo(
      longFirst.getBoundingClientRect().left,
      0
    );
  },
};

const { leftPageFailure, postSubmit } = TEXTS.messages.error;

// 안내 토스트를 쓰는 실제 문구 - 저장 요청 중 떠난 뒤 실패했을 때(useSignUp·useCreatePost·useUpdatePost).
// 버튼은 그 폼으로 돌아가 입력을 되살린다. 글이 삭제돼 다시 수정할 수 없으면 버튼이 없다
const LEFT_PAGE_FAILURES = [
  {
    label: '가입 - 닉네임 중복',
    title: leftPageFailure.signUpTitle,
    description: leftPageFailure.signUpDuplicateNickname,
    actionLabel: TEXTS.buttons.signUpAgain,
  },
  {
    label: '가입 - 이메일 중복',
    title: leftPageFailure.signUpTitle,
    description: TEXTS.auth.signup.emailDuplicate,
    actionLabel: TEXTS.buttons.login,
  },
  {
    label: '가입 - 그 밖',
    title: leftPageFailure.signUpTitle,
    description: leftPageFailure.retryLater,
    actionLabel: TEXTS.buttons.signUpAgain,
  },
  {
    label: '등록 - 폴더 없음',
    title: leftPageFailure.postCreateTitle,
    description: postSubmit.folderNotFound,
    actionLabel: TEXTS.buttons.createPostAgain,
  },
  {
    label: '등록 - 일시적 실패',
    title: leftPageFailure.postCreateTitle,
    description: leftPageFailure.retryLater,
    actionLabel: TEXTS.buttons.createPostAgain,
  },
  {
    label: '수정 - 주소 오류',
    title: leftPageFailure.postUpdateTitle,
    description: postSubmit.urlUnresolvable,
    actionLabel: TEXTS.buttons.updatePostAgain,
  },
  {
    label: '수정 - 글 삭제됨',
    title: leftPageFailure.postUpdateTitle,
    description: postSubmit.postDeleted,
    actionLabel: null,
  },
];

export const NoticeLeftPageFailure: Story = {
  render: () => (
    <div className="flex flex-col gap-2 pointer-events-auto">
      <Toaster />
      <div className="flex flex-wrap gap-2">
        {LEFT_PAGE_FAILURES.map(({ label, title, description, actionLabel }) => (
          <Button
            key={label}
            variant="outline"
            onClick={() =>
              showNoticeToast({
                variant: 'error',
                id: `left-page-failure:${label}`,
                title,
                description,
                ...(actionLabel && {
                  action: { label: actionLabel, onClick: () => console.log(actionLabel) },
                }),
              })
            }
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  ),
};

const NOTICE_UNTIL_CLOSED_ID = 'notice-until-closed';

function NoticeDurationDemo() {
  // 닫지 않으면 이어서 여는 스토리에도 남는다
  useEffect(
    () => () => {
      toast.dismiss(NOTICE_UNTIL_CLOSED_ID);
    },
    []
  );

  return (
    <div className="flex flex-wrap gap-2">
      <Toaster />
      <Button
        variant="outline"
        onClick={() =>
          showNoticeToast({
            variant: 'info',
            title: NOTICE.infoTitle,
            description: NOTICE.description,
          })
        }
      >
        안내 - 기본 (약 4초)
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          showNoticeToast({
            variant: 'info',
            title: NOTICE.infoTitle,
            description: NOTICE.description,
            duration: 8000,
          })
        }
      >
        안내 - 8초
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          showNoticeToast({
            variant: 'info',
            title: NOTICE.infoTitle,
            description: NOTICE.description,
            duration: Infinity,
            id: NOTICE_UNTIL_CLOSED_ID,
          })
        }
      >
        안내 - 닫을 때까지
      </Button>
    </div>
  );
}

export const NoticeDuration: Story = {
  render: () => <NoticeDurationDemo />,
};
