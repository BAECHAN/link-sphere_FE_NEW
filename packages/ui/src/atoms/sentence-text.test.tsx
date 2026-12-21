import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SentenceText } from '@baechan/ui/atoms/sentence-text';

/** 문장 조각(inline-block)만 골라 그 글자를 돌려준다 */
function pieces(root: HTMLElement) {
  return [...root.querySelectorAll('.inline-block')].map((piece) => piece.textContent);
}

describe('SentenceText', () => {
  it('두 문장이면 문장마다 조각으로 감싸고 사이 공백은 조각 밖에 남긴다', () => {
    render(
      <SentenceText data-testid="text">
        요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.
      </SentenceText>
    );

    const text = screen.getByTestId('text');

    expect(pieces(text)).toEqual([
      '요청이 많아 잠시 막혔어요.',
      '오후 4시 이후에 다시 시도해주세요.',
    ]);
    expect(text.textContent).toBe('요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.');
  });

  it('한 문장이면 조각 하나로 그린다', () => {
    render(
      <SentenceText data-testid="text">다른 탭에서 로그인한 계정으로 바뀌었어요.</SentenceText>
    );

    expect(pieces(screen.getByTestId('text'))).toEqual([
      '다른 탭에서 로그인한 계정으로 바뀌었어요.',
    ]);
  });

  it('글 끝의 공백은 조각 밖에 남겨 뒤에 오는 링크와 붙지 않게 한다', () => {
    render(
      <p data-testid="line">
        <SentenceText data-testid="text">{'홈에서 먼저 확인해주세요. '}</SentenceText>
        <a href="#feed">홈에서 확인하기</a>
      </p>
    );

    const text = screen.getByTestId('text');

    // 조각 안의 끝 공백은 브라우저가 지운다 - 조각에는 공백이 없고, 공백은 조각 뒤의 글자 노드여야 한다
    expect(pieces(text)).toEqual(['홈에서 먼저 확인해주세요.']);
    expect(text.lastChild?.nodeType).toBe(Node.TEXT_NODE);
    expect(screen.getByTestId('line').textContent).toBe(
      '홈에서 먼저 확인해주세요. 홈에서 확인하기'
    );
  });

  it('글 앞의 공백도 조각 밖에 남긴다', () => {
    render(
      <p data-testid="line">
        <strong>안내</strong>
        <SentenceText data-testid="text">{' 저장하지 못했어요.'}</SentenceText>
      </p>
    );

    expect(pieces(screen.getByTestId('text'))).toEqual(['저장하지 못했어요.']);
    expect(screen.getByTestId('line').textContent).toBe('안내 저장하지 못했어요.');
  });

  it('공백뿐인 글은 조각 없이 공백 하나로 그린다', () => {
    render(<SentenceText data-testid="text"> </SentenceText>);

    const text = screen.getByTestId('text');

    expect(pieces(text)).toEqual([]);
    expect(text.textContent).toBe(' ');
  });

  it('문장 끝이 아닌 자리의 빈 줄에서 생기는 빈 조각은 그리지 않는다', () => {
    render(<SentenceText data-testid="text">{'첫 줄\n\n둘째 줄'}</SentenceText>);

    const text = screen.getByTestId('text');

    expect(pieces(text)).toEqual(['첫 줄', '둘째 줄']);
    expect(text.textContent).toBe('첫 줄 둘째 줄');
  });

  it('글에 이미 든 줄바꿈은 문장 사이로 본다', () => {
    render(
      <SentenceText data-testid="text">
        {'저장하지 못했어요.\n\n잠시 뒤 다시 시도해주세요.'}
      </SentenceText>
    );

    const text = screen.getByTestId('text');

    expect(pieces(text)).toEqual(['저장하지 못했어요.', '잠시 뒤 다시 시도해주세요.']);
    expect(text.textContent).toBe('저장하지 못했어요. 잠시 뒤 다시 시도해주세요.');
  });

  it('같은 문장이 두 번 나와도 둘 다 그린다', () => {
    render(<SentenceText data-testid="text">확인해주세요. 확인해주세요.</SentenceText>);

    expect(pieces(screen.getByTestId('text'))).toEqual(['확인해주세요.', '확인해주세요.']);
  });
});
