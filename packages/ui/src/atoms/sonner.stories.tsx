import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import { Toaster } from '@baechan/ui/atoms/sonner';
import { toast } from '@baechan/ui/lib/toast/toast';
import { Button } from '@baechan/ui/atoms/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@baechan/ui/atoms/dialog';

const meta = {
  title: 'Shared/UI/Atoms/Sonner',
  component: Toaster,
  tags: ['ready'],
  parameters: {
    // 문서 페이지는 스토리를 한 화면에 함께 그리는데, sonner 토스트 저장소는 페이지에 하나라 한 스토리에서 띄운 토스트가
    // 모든 스토리의 Toaster에 떴다. 스토리마다 iframe으로 그려 저장소를 나눈다 - iframe에서는 컨트롤이 스토리를 갱신하지
    // 못하지만(https://storybook.js.org/docs/api/doc-blocks/doc-block-story#inline) 이 스토리들은 args를 쓰지 않는다.
    // 높이는 한 번에 보이는 토스트 최대 3개(sonner 기본값)를 펼쳐도 잘리지 않고 모달과 겹치지 않는 값이다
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

// 견본 버튼 줄 - 토스터는 화면에 고정된 층이라 문서 모드에서는 다른 스토리 위에 겹쳐 보일 수 있다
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

// 두 문장·세 문장 문구 - 여러 견본이 함께 쓴다
const SESSION_EXPIRED = '로그인이 만료됐어요. 다시 로그인하면 이어서 이용할 수 있어요.';
const LONG_ERROR =
  '요청이 보안 정책에 막혔어요. 내용이 너무 길거나 허용되지 않는 문자가 포함됐을 수 있어요. 짧은 시간에 요청이 많았다면 잠시 후 다시 시도해주세요.';

// 버튼 없는 토스트 - 종류마다 색·아이콘이 다르고 닫기 X가 줄 끝에 있다. 진행 중(loading)은 종류 색이 없어 기본 토스트 색이고
// 스스로 닫히지 않는다(앱에서는 계정 수정이 끝나면 호출부가 닫는다)
const KINDS: ToastSample[] = [
  { label: '성공', show: () => toast.success('북마크를 제거했어요.') },
  { label: '안내', show: () => toast.info('다른 탭에서 로그인한 계정으로 바뀌었어요.') },
  { label: '오류', show: () => toast.error('되돌리지 못했어요.') },
  { label: '경고', show: () => toast.warning(LONG_ERROR) },
  { label: '진행 중', show: () => toast.loading('수정 중...') },
];

export const Kinds: Story = {
  render: () => <ToastSamples samples={KINDS} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '안내' }));

    const toastMessage = await within(document.body).findByText(/다른 탭에서 로그인한 계정/);

    await userEvent.keyboard('{Alt>}[KeyT]{/Alt}');

    const region = within(document.body).getByRole('region', { name: /알림/ });

    await expect(region).toContainElement(toastMessage);
    await expect(region).toContainElement(document.activeElement as HTMLElement);
  },
};

const logAction = (label: string) => ({ label, onClick: () => console.log(label) });

// 버튼(action)의 자리는 호출부가 아니라 래퍼가 정한다(packages/ui/src/lib/toast/toast-layout.ts). 문구가 한 줄이면
// 같은 줄 오른쪽이고 닫기 X가 없다
const INLINE_ACTIONS: ToastSample[] = [
  {
    label: '저장 + 보기',
    show: () =>
      toast.success('개발에 저장했어요.', {
        action: logAction('보기'),
      }),
  },
  {
    // 한 줄 문구 중 가장 긴 경우(폴더 이름 최대 15자) - 좁은 화면(360px 이하)에서는 버튼만 아래 줄로 내려간다
    label: '15자 폴더 + 보기',
    show: () =>
      toast.success('가나다라마바사아자차카타파하가에 저장했어요.', {
        action: logAction('보기'),
      }),
  },
  {
    label: '삭제 + 되돌리기',
    show: () =>
      toast.success('북마크를 제거했어요.', {
        action: logAction('되돌리기'),
      }),
  },
  {
    label: '저장 + 보기 + 메모 쓰기',
    show: () =>
      toast.success('개발에 저장했어요.', {
        action: logAction('보기'),
        secondaryAction: logAction('메모 쓰기'),
      }),
  },
  {
    // 버튼이 둘이고 문구가 가장 길 때 - 두 버튼이 갈라지지 않고 함께 아래 줄로 내려간다
    label: '15자 폴더 + 버튼 두 개',
    show: () =>
      toast.success('가나다라마바사아자차카타파하가에 저장했어요.', {
        action: logAction('보기'),
        secondaryAction: logAction('메모 쓰기'),
      }),
  },
];

export const InlineAction: Story = {
  render: () => <ToastSamples samples={INLINE_ACTIONS} />,
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);

    await userEvent.click(canvas.getByRole('button', { name: '15자 폴더 + 버튼 두 개' }));

    const view = await body.findByRole('button', { name: '보기' });
    const memo = body.getByRole('button', { name: '메모 쓰기' });

    await expect(memo.getBoundingClientRect().top).toBe(view.getBoundingClientRect().top);

    // sonner는 직접 만든 버튼을 눌러도 닫아 주지 않는다 - 래퍼가 닫는다
    await userEvent.click(memo);
    await waitFor(() => expect(memo).not.toBeInTheDocument());
  },
};

// 문구가 여러 줄(문장이 둘 이상이거나 설명이 있다)이면 버튼은 문구 아래 줄 오른쪽, 닫기 X는 오른쪽 위다.
// 버튼이 문구 옆 세로 가운데에 끼는 모양은 쓰지 않는다(docs/UNSAVED-CHANGES-GUARD.md §5)
const STACKED_ACTIONS: ToastSample[] = [
  {
    label: '두 문장 + 버튼',
    show: () =>
      toast.info(SESSION_EXPIRED, {
        action: logAction('로그인'),
      }),
  },
  {
    label: '문구 + 설명 + 버튼',
    show: () =>
      toast.success('개발 폴더에서 제거했어요.', {
        description: '마지막 폴더라서 북마크도 함께 제거했어요.',
        action: logAction('되돌리기'),
      }),
  },
  {
    label: '제목 + 본문 + 버튼 (푸시 알림)',
    show: () =>
      toast('새로운 알림', {
        description: '마지막 폴더라서 북마크도 함께 제거했어요.',
        action: logAction('보러가기'),
      }),
  },
];

export const StackedAction: Story = {
  render: () => <ToastSamples samples={STACKED_ACTIONS} />,
};

const SHORT_TWO_SENTENCES = '요청이 많아요. 잠시 후 다시 시도해주세요.';

// 래퍼(packages/ui/src/lib/toast/toast.ts)가 두 문장 이상인 문구를 문장 조각으로 그린다 - 한 줄에 다 들어가면 그대로
// 한 줄(첫 버튼), 안 들어가면 문장 앞에서 줄이 바뀌고(둘째 버튼), 한 줄보다 긴 문장(마지막 버튼)은 그 문장 안에서 접힌다
const SENTENCE_LINE_BREAKS = [
  { label: '짧은 두 문장 (error)', show: () => toast.error(SHORT_TWO_SENTENCES) },
  { label: '두 문장 (info)', show: () => toast.info(SESSION_EXPIRED) },
  {
    label: '두 문장 (success)',
    show: () => toast.success('가입을 완료했어요. 메일함에서 인증 링크를 확인해주세요.'),
  },
  {
    label: '두 문장 (error)',
    show: () =>
      toast.error('올바른 URL이 아니에요. http:// 또는 https://로 시작하는지 확인해주세요.'),
  },
  { label: '세 문장 (긴 문장)', show: () => toast.error(LONG_ERROR) },
];

export const SentenceLineBreak: Story = {
  render: () => (
    <div className="flex flex-col gap-2 pointer-events-auto">
      <Toaster />
      <div className="flex flex-wrap gap-2">
        {SENTENCE_LINE_BREAKS.map(({ label, show }) => (
          <Button key={label} variant="outline" onClick={show}>
            {label}
          </Button>
        ))}
      </div>
    </div>
  ),
  // 토스트 폭(스토리 테스트 화면 414px에서 약 382px)에 짧은 두 문장은 다 들어가고 SESSION_EXPIRED는 안 들어간다.
  // 띄운 직후 맨 앞 토스트를 잰다 - 뒤로 밀린 토스트는 sonner가 줄여 그린다
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);

    await userEvent.click(canvas.getByRole('button', { name: '짧은 두 문장 (error)' }));

    const shortFirst = await body.findByText('요청이 많아요.');
    const shortSecond = body.getByText('잠시 후 다시 시도해주세요.');

    await expect(shortSecond.getBoundingClientRect().top).toBeCloseTo(
      shortFirst.getBoundingClientRect().top,
      0
    );

    await userEvent.click(canvas.getByRole('button', { name: '두 문장 (info)' }));

    const longFirst = await body.findByText('로그인이 만료됐어요.');
    const longSecond = body.getByText('다시 로그인하면 이어서 이용할 수 있어요.');

    await expect(longSecond.getBoundingClientRect().top).toBeGreaterThan(
      longFirst.getBoundingClientRect().top
    );
    await expect(longSecond.getBoundingClientRect().left).toBeCloseTo(
      longFirst.getBoundingClientRect().left,
      0
    );
  },
};

const OVER_MODAL = {
  open: '모달 열기',
  title: '모달 위의 토스트',
  description: '모달이 열린 채로도 토스트의 버튼과 닫기가 눌리고, 눌러도 모달은 닫히지 않아요.',
  show: '되돌리기 토스트 띄우기',
};

// Radix 모달은 열려 있는 동안 body에 pointer-events: none을 건다 - 토스터가 Radix Branch라 그 위에서도 눌리고,
// 토스트를 눌러도 "모달 바깥 클릭"으로 잡히지 않는다(sonner.tsx)
export const OverModal: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Toaster />
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">{OVER_MODAL.open}</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{OVER_MODAL.title}</DialogTitle>
            <DialogDescription>{OVER_MODAL.description}</DialogDescription>
          </DialogHeader>
          <Button
            variant="outline"
            onClick={() =>
              toast.info(SESSION_EXPIRED, {
                duration: Infinity,
                action: {
                  label: '되돌리기',
                  onClick: () => console.log('undo'),
                },
              })
            }
          >
            {OVER_MODAL.show}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  ),
};

const UNTIL_CLOSED_ID = 'until-closed';

function DurationDemo() {
  // 토스트 저장소는 페이지에 하나라, 닫지 않으면 이어서 여는 스토리에도 남는다
  useEffect(
    () => () => {
      toast.dismiss(UNTIL_CLOSED_ID);
    },
    []
  );

  return (
    <div className="flex flex-wrap gap-2">
      <Toaster />
      <Button variant="outline" onClick={() => toast.success('주소를 복사했어요.')}>
        기본 (약 4초)
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.success('북마크를 제거했어요.', {
            duration: 8000,
            action: logAction('되돌리기'),
          })
        }
      >
        8초
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error('글을 저장하지 못했어요.', { duration: Infinity, id: UNTIL_CLOSED_ID })
        }
      >
        닫을 때까지
      </Button>
    </div>
  );
}

export const Duration: Story = {
  render: () => <DurationDemo />,
};

const SAVE_TOAST_ID = 'save';
const SAVED = '저장했어요.';

function LoadingToSuccessDemo() {
  useEffect(
    () => () => {
      toast.dismiss(SAVE_TOAST_ID);
    },
    []
  );

  const save = async () => {
    toast.loading('저장하고 있어요.', { id: SAVE_TOAST_ID });
    // 저장 요청 대신 1.5초를 기다린다
    await new Promise((resolve) => setTimeout(resolve, 1500));
    toast.success(SAVED, { id: SAVE_TOAST_ID });
  };

  return (
    <div>
      <Toaster />
      <Button variant="outline" onClick={save}>
        저장
      </Button>
    </div>
  );
}

export const LoadingToSuccess: Story = {
  render: () => <LoadingToSuccessDemo />,
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);

    await userEvent.click(canvas.getByRole('button', { name: '저장' }));
    await expect(await body.findByText('저장하고 있어요.')).toBeInTheDocument();
    await expect(await body.findByText(SAVED, {}, { timeout: 4000 })).toBeInTheDocument();
    // 새로 쌓이지 않고 같은 토스트가 바뀐다
    await expect(body.queryByText('저장하고 있어요.')).toBeNull();
  },
};

export const BottomOffset: Story = {
  render: () => (
    <div style={{ '--toast-offset-bottom': '80px' } as React.CSSProperties}>
      <Toaster />
      <Button variant="outline" onClick={() => toast.success('북마크를 제거했어요.')}>
        토스트 띄우기
      </Button>
      <div className="fixed inset-x-0 bottom-0 flex h-16 items-center justify-center border-t bg-bg-layer-default text-sm">
        화면 아래에 고정된 막대
      </div>
    </div>
  ),
};
