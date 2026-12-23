import { createElement, isValidElement, type ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast as sonnerToast } from 'sonner';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { toast } from '@baechan/ui/lib/toast/toast';
import {
  INLINE_ACTION_CLASS_NAMES,
  STACKED_ACTION_CLASS_NAMES,
} from '@baechan/ui/lib/toast/toast-layout';

// 래퍼가 sonner에 넘긴 인자를 그대로 확인한다
vi.mock('sonner', () => ({
  toast: Object.assign(vi.fn(), {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
    dismiss: vi.fn(),
  }),
}));

const TWO_SENTENCES = '로그인이 만료됐어요. 다시 로그인하면 이어서 이용할 수 있어요.';
const ONE_SENTENCE = '다른 탭에서 로그인한 계정으로 바뀌었어요.';

beforeEach(() => {
  vi.clearAllMocks();
});

/** sonner에 넘어간 문구를 그려 문장 조각(inline-block)의 글자를 돌려준다 */
function renderedPieces(message: unknown) {
  const { container } = render(message as ReactElement);

  return [...container.querySelectorAll('.inline-block')].map((piece) => piece.textContent);
}

// 두 문장 이상이면 문장 조각 부품으로 넘겨, 한 줄에 다 안 들어갈 때만 문장 앞에서 줄이 바뀐다
// (docs/FE-ARCHITECTURE.md §30)
describe('toast 문장 줄바꿈', () => {
  it('두 문장이면 원래 문구를 문장 조각 부품으로 감싸 넘긴다', () => {
    toast.info(TWO_SENTENCES);

    const [message] = vi.mocked(sonnerToast.info).mock.calls[0] ?? [];

    expect(isValidElement(message) && message.type).toBe(SentenceText);
    expect(renderedPieces(message)).toEqual([
      '로그인이 만료됐어요.',
      '다시 로그인하면 이어서 이용할 수 있어요.',
    ]);
  });

  it('세 문장 이상이면 문장마다 조각이 되고, 물음표로 끝난 문장도 나뉜다', () => {
    toast.error('정말 나갈까요? 입력한 내용이 사라져요. 다시 확인해주세요.');

    const [message] = vi.mocked(sonnerToast.error).mock.calls[0] ?? [];

    expect(renderedPieces(message)).toEqual([
      '정말 나갈까요?',
      '입력한 내용이 사라져요.',
      '다시 확인해주세요.',
    ]);
  });

  it('한 문장이면 그대로 둔다', () => {
    toast.info(ONE_SENTENCE);

    expect(sonnerToast.info).toHaveBeenCalledWith(ONE_SENTENCE, expect.anything());
  });

  it.each([
    ['한글 뒤가 아닌 마침표(닉네임 안내)', '한글·영문·숫자·_ . -만 사용해주세요.'],
    ['소수점', '약 3.5분 뒤 다시 시도해주세요.'],
    ['URL 끝의 마침표', '주소는 https://linksphere.click. 이 주소로 접속해주세요.'],
    ['영어 문장', 'Request failed. Please retry.'],
  ])('%s는 건드리지 않는다', (_, message) => {
    toast.error(message);

    expect(sonnerToast.error).toHaveBeenCalledWith(message, expect.anything());
  });

  it('URL이 든 문장도 한글 뒤 마침표에서만 나눈다', () => {
    toast.error('올바른 URL이 아니에요. http:// 또는 https://로 시작하는지 확인해주세요.');

    const [message] = vi.mocked(sonnerToast.error).mock.calls[0] ?? [];

    expect(renderedPieces(message)).toEqual([
      '올바른 URL이 아니에요.',
      'http:// 또는 https://로 시작하는지 확인해주세요.',
    ]);
  });

  it('문자열이 아닌 메시지(ReactNode)는 그대로 넘긴다', () => {
    const node = createElement('span', null, '첫 문장이에요. 둘째 문장이에요.');

    toast(node);

    expect(sonnerToast).toHaveBeenCalledWith(node, expect.anything());
  });

  it('위치 정책과 호출자 옵션 병합은 그대로다', () => {
    toast.success('가입을 완료했어요. 메일함에서 인증 링크를 확인해주세요.', { id: 'dedup' });

    expect(sonnerToast.success).toHaveBeenCalledWith(expect.anything(), {
      position: 'bottom-center',
      id: 'dedup',
    });
  });
});

// 버튼(action)이 달린 토스트의 배치는 호출부가 아니라 래퍼가 정한다(docs/FE-ARCHITECTURE.md §14 "버튼 배치")
describe('toast 버튼 배치', () => {
  const action = { label: '보기', onClick: () => {} };

  it('버튼이 없으면 배치 옵션을 더하지 않는다', () => {
    toast.info(TWO_SENTENCES, { id: 'no-action' });

    expect(sonnerToast.info).toHaveBeenCalledWith(expect.anything(), {
      position: 'top-center',
      id: 'no-action',
    });
  });

  it('버튼이 있고 문구가 한 줄이면 같은 줄 배치다 - 닫기 X를 끄고, 좁아서 안 들어가면 버튼만 내려가는 클래스를 입힌다', () => {
    toast.success('개발에 저장했어요.', { action });

    expect(sonnerToast.success).toHaveBeenCalledWith(expect.anything(), {
      position: 'bottom-center',
      action,
      closeButton: false,
      classNames: INLINE_ACTION_CLASS_NAMES,
    });
  });

  it('버튼이 있고 문구가 두 문장이면 아래 줄 배치다 - 닫기 X는 그대로 둔다', () => {
    toast.info(TWO_SENTENCES, { action });

    expect(sonnerToast.info).toHaveBeenCalledWith(expect.anything(), {
      position: 'top-center',
      action,
      classNames: STACKED_ACTION_CLASS_NAMES,
    });
  });

  it('버튼이 있고 설명이 있으면 문구가 한 문장이어도 아래 줄 배치다', () => {
    const description = '마지막 폴더라서 북마크도 함께 제거했어요.';

    toast.success('북마크를 제거했어요.', { description, action });

    expect(sonnerToast.success).toHaveBeenCalledWith(expect.anything(), {
      position: 'bottom-center',
      description,
      action,
      classNames: STACKED_ACTION_CLASS_NAMES,
    });
  });

  it('버튼이 있고 문구가 문자열이 아니면(줄 수를 알 수 없다) 아래 줄 배치다', () => {
    toast(createElement('span', null, '문구'), { action });

    expect(sonnerToast).toHaveBeenCalledWith(expect.anything(), {
      position: 'top-center',
      action,
      classNames: STACKED_ACTION_CLASS_NAMES,
    });
  });

  it('호출부는 배치를 고를 수 없다 - classNames·closeButton을 넘기면 타입 오류다', () => {
    // @ts-expect-error 배치 클래스는 래퍼가 정한다
    toast.error('문구', { classNames: { toast: 'flex' } });
    // @ts-expect-error 닫기 X 유무는 래퍼가 정한다
    toast.error('문구', { closeButton: false });

    expect(sonnerToast.error).toHaveBeenCalledTimes(2);
  });

  it('변수에 담아 넘긴 모양 옵션(타입이 못 막는다)은 버린다', () => {
    const smuggled = { action, closeButton: false, classNames: { toast: 'flex' } };

    toast.info(TWO_SENTENCES, smuggled);

    expect(sonnerToast.info).toHaveBeenCalledWith(expect.anything(), {
      position: 'top-center',
      action,
      classNames: STACKED_ACTION_CLASS_NAMES,
    });
  });

  it('UNSAFE_classNames(shared/lib/toast 전용)는 배치 클래스 위에 합쳐 넘기고 sonner에는 그 이름으로 넘기지 않는다', () => {
    toast.error('제목', {
      description: '설명',
      action,
      UNSAFE_classNames: { title: 'custom-title' },
    });

    expect(sonnerToast.error).toHaveBeenCalledWith('제목', {
      position: 'top-center',
      description: '설명',
      action,
      classNames: { ...STACKED_ACTION_CLASS_NAMES, title: 'custom-title' },
    });
  });
});

// 버튼이 둘이면 래퍼가 한 묶음 요소를 만들어 sonner의 버튼 자리에 넘긴다. sonner는 직접 만든 요소에 배치 클래스도, 누른 뒤
// 닫기도 붙여 주지 않는다(sonner 2.0.8 dist/index.mjs:876)
describe('toast 버튼 두 개', () => {
  const MESSAGE = '개발에 저장했어요.';

  function showWithTwoActions(options?: { id?: string; description?: string }) {
    const action = { label: '보기', onClick: vi.fn() };
    const secondaryAction = { label: '메모 쓰기', onClick: vi.fn() };

    toast.success(MESSAGE, { ...options, action, secondaryAction });

    const [, passed] = vi.mocked(sonnerToast.success).mock.calls.at(-1) ?? [];

    return { action, secondaryAction, passed };
  }

  it('두 버튼을 한 묶음으로, action이 먼저 오게 그린다', () => {
    const { passed } = showWithTwoActions();

    render(passed?.action as ReactElement);

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      '보기',
      '메모 쓰기',
    ]);
  });

  it('배치 규칙은 버튼이 하나일 때와 같고, 자리 클래스는 묶음이 갖는다', () => {
    const inline = showWithTwoActions().passed;

    expect(inline).toMatchObject({ closeButton: false, classNames: INLINE_ACTION_CLASS_NAMES });
    expect(render(inline?.action as ReactElement).container.firstElementChild).toHaveClass(
      INLINE_ACTION_CLASS_NAMES.actionButton
    );

    const stacked = showWithTwoActions({ description: '설명' }).passed;

    expect(stacked).toMatchObject({ classNames: STACKED_ACTION_CLASS_NAMES });
    expect(stacked).not.toHaveProperty('closeButton');
    expect(render(stacked?.action as ReactElement).container.firstElementChild).toHaveClass(
      ...STACKED_ACTION_CLASS_NAMES.actionButton.split(' ')
    );
  });

  it('누르면 그 버튼의 일만 하고 그 토스트를 닫는다', async () => {
    const user = userEvent.setup();
    const { action, secondaryAction, passed } = showWithTwoActions();

    render(passed?.action as ReactElement);
    await user.click(screen.getByRole('button', { name: '메모 쓰기' }));

    expect(secondaryAction.onClick).toHaveBeenCalledTimes(1);
    expect(action.onClick).not.toHaveBeenCalled();
    expect(passed?.id).toBeDefined();
    expect(sonnerToast.dismiss).toHaveBeenCalledExactlyOnceWith(passed?.id);
  });

  it('호출부가 정한 id가 있으면 그 id로 띄우고 닫는다', async () => {
    const user = userEvent.setup();
    const { passed } = showWithTwoActions({ id: 'saved' });

    render(passed?.action as ReactElement);
    await user.click(screen.getByRole('button', { name: '보기' }));

    expect(passed?.id).toBe('saved');
    expect(sonnerToast.dismiss).toHaveBeenCalledExactlyOnceWith('saved');
  });

  it('id를 안 정한 토스트끼리는 서로 다른 id를 쓴다 - 같으면 뒤 토스트가 앞 토스트를 바꿔 버린다', () => {
    expect(showWithTwoActions().passed?.id).not.toBe(showWithTwoActions().passed?.id);
  });
});
