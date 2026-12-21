import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FormAlert } from '@baechan/ui/elements/FormAlert';

const TWO_SENTENCES = '요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.';

/** 문장 조각(inline-block)만 골라 그 글자를 돌려준다 */
function pieces(root: HTMLElement) {
  return [...root.querySelectorAll('span.inline-block')].map((piece) => piece.textContent);
}

describe('FormAlert의 문장 단위 줄바꿈', () => {
  it('문자열로 받은 글은 문장마다 조각으로 그리고, 상자의 글은 그대로 읽힌다', () => {
    render(<FormAlert>{TWO_SENTENCES}</FormAlert>);

    const alert = screen.getByRole('alert');

    expect(pieces(alert)).toEqual([
      '요청이 많아 잠시 막혔어요.',
      '오후 4시 이후에 다시 시도해주세요.',
    ]);
    expect(alert).toHaveTextContent(TWO_SENTENCES);
  });

  it('글 뒤에 링크를 함께 받으면 글만 조각으로 그리고 링크와 사이 공백은 그대로 둔다', () => {
    const showLink = true;

    // 앱의 게시글 폼이 넘기는 모양 - 문구 문자열 하나와, 공백·링크를 묶은 조각
    render(
      <FormAlert>
        {TWO_SENTENCES}
        {showLink && (
          <>
            {' '}
            <a href="#feed">홈에서 확인하기</a>
          </>
        )}
      </FormAlert>
    );

    const alert = screen.getByRole('alert');

    expect(pieces(alert)).toEqual([
      '요청이 많아 잠시 막혔어요.',
      '오후 4시 이후에 다시 시도해주세요.',
    ]);
    expect(screen.getByRole('link', { name: '홈에서 확인하기' })).toBeInTheDocument();
    expect(alert.textContent).toBe(`${TWO_SENTENCES} 홈에서 확인하기`);
  });

  it('JSX에 글·공백·링크를 이어 적어도 글과 링크 사이 공백이 남는다', () => {
    render(
      <FormAlert>
        저장하지 못했어요. 홈에서 먼저 확인해주세요. <a href="#feed">홈에서 확인하기</a>
      </FormAlert>
    );

    const alert = screen.getByRole('alert');

    expect(pieces(alert)).toEqual(['저장하지 못했어요.', '홈에서 먼저 확인해주세요.']);
    expect(alert.textContent).toBe('저장하지 못했어요. 홈에서 먼저 확인해주세요. 홈에서 확인하기');
  });

  it('문자열이 아닌 자식은 건드리지 않는다', () => {
    render(
      <FormAlert>
        <strong>{TWO_SENTENCES}</strong>
      </FormAlert>
    );

    const alert = screen.getByRole('alert');

    expect(pieces(alert)).toEqual([]);
    expect(alert.querySelector('strong')).toHaveTextContent(TWO_SENTENCES);
  });
});
