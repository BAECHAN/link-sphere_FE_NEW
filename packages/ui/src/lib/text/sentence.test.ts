import { describe, expect, it } from 'vitest';
import { splitSentences } from '@baechan/ui/lib/text/sentence';

describe('splitSentences', () => {
  it('두 문장이면 문장 끝 공백에서 나눈다', () => {
    expect(splitSentences('로그인이 만료됐어요. 다시 로그인하면 이어서 이용할 수 있어요.')).toEqual(
      ['로그인이 만료됐어요.', '다시 로그인하면 이어서 이용할 수 있어요.']
    );
  });

  it('세 문장 이상이면 문장마다 나누고, 물음표와 느낌표로 끝난 문장도 나눈다', () => {
    expect(splitSentences('정말 나갈까요? 입력한 내용이 사라져요! 다시 확인해주세요.')).toEqual([
      '정말 나갈까요?',
      '입력한 내용이 사라져요!',
      '다시 확인해주세요.',
    ]);
  });

  it('한 문장이면 그 문장 하나만 돌려준다', () => {
    expect(splitSentences('다른 탭에서 로그인한 계정으로 바뀌었어요.')).toEqual([
      '다른 탭에서 로그인한 계정으로 바뀌었어요.',
    ]);
  });

  it.each([
    ['한글 뒤가 아닌 마침표(닉네임 안내)', '한글·영문·숫자·_ . -만 사용해주세요.'],
    ['소수점', '약 3.5분 뒤 다시 시도해주세요.'],
    ['URL 끝의 마침표', '주소는 https://linksphere.click. 이 주소로 접속해주세요.'],
    ['영어 문장', 'Request failed. Please retry.'],
  ])('%s는 나누지 않는다', (_, text) => {
    expect(splitSentences(text)).toEqual([text]);
  });

  it('URL이 든 문구도 한글 뒤 마침표에서만 나눈다', () => {
    expect(
      splitSentences('올바른 URL이 아니에요. http:// 또는 https://로 시작하는지 확인해주세요.')
    ).toEqual(['올바른 URL이 아니에요.', 'http:// 또는 https://로 시작하는지 확인해주세요.']);
  });

  it('문장 사이 공백이 여러 칸이어도 한 번만 나눈다', () => {
    expect(splitSentences('가입을 완료했어요.   메일함을 확인해주세요.')).toEqual([
      '가입을 완료했어요.',
      '메일함을 확인해주세요.',
    ]);
  });

  it('빈 문자열은 빈 문자열 하나로 돌려준다', () => {
    expect(splitSentences('')).toEqual(['']);
  });

  // 아래 둘은 받은 글을 다듬지 않는다는 뜻이다. 빈 조각을 그리지 않는 일은 그리는 쪽(SentenceText)이 맡는다
  it('문장 끝 뒤에 공백만 남으면 빈 조각이 하나 붙는다', () => {
    expect(splitSentences('가입을 완료했어요. ')).toEqual(['가입을 완료했어요.', '']);
  });

  it('문장 끝이 아닌 자리의 빈 줄은 빈 조각이 된다', () => {
    expect(splitSentences('첫 줄\n\n둘째 줄')).toEqual(['첫 줄', '', '둘째 줄']);
  });

  it('문장 끝 뒤의 줄바꿈은 여러 개여도 공백처럼 문장 사이 하나로 본다', () => {
    expect(splitSentences('저장하지 못했어요.\n\n잠시 뒤 다시 시도해주세요.')).toEqual([
      '저장하지 못했어요.',
      '잠시 뒤 다시 시도해주세요.',
    ]);
  });
});
