import { act, fireEvent, screen } from '@testing-library/react';
import { renderWithUiTexts } from '#test/render';
import { BackToTopButton } from '@baechan/ui/elements/BackToTopButton';
import { KO_UI_TEXTS } from '@baechan/ui/texts/ko-ui-texts';

function scrollTo(y: number) {
  act(() => {
    window.scrollY = y;
    fireEvent.scroll(window);
  });
}

describe('BackToTopButton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.scrollY = 0;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('처음엔 보이지 않는다', () => {
    renderWithUiTexts(<BackToTopButton />);

    expect(
      screen.queryByRole('button', { name: KO_UI_TEXTS.backToTopButton.label })
    ).not.toBeInTheDocument();
  });

  it('300px 넘게 스크롤하면 나타난다', () => {
    renderWithUiTexts(<BackToTopButton />);

    scrollTo(301);

    expect(
      screen.getByRole('button', { name: KO_UI_TEXTS.backToTopButton.label })
    ).toBeInTheDocument();
  });

  it('다시 위로 올라가면 exit 애니메이션(200ms)이 끝날 때까지 남아 있다가 사라진다', () => {
    renderWithUiTexts(<BackToTopButton />);
    scrollTo(301);

    scrollTo(0);
    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(
      screen.getByRole('button', { name: KO_UI_TEXTS.backToTopButton.label })
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(
      screen.queryByRole('button', { name: KO_UI_TEXTS.backToTopButton.label })
    ).not.toBeInTheDocument();
  });

  it('사라지는 도중에 다시 내려가면 사라지지 않는다', () => {
    renderWithUiTexts(<BackToTopButton />);
    scrollTo(301);
    scrollTo(0);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    scrollTo(301);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(
      screen.getByRole('button', { name: KO_UI_TEXTS.backToTopButton.label })
    ).toBeInTheDocument();
  });
});
