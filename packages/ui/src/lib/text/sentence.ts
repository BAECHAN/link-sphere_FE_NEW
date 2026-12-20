/**
 * 문구를 문장으로 나눈다. 문장 끝은 한글 바로 뒤 `.` `?` `!` 다음의 공백이다. 여러 문장 문구가 문장 중간에서 줄이 넘어가지
 * 않게 그리는 자리(토스트, 확인창)가 이 결과로 줄을 바꾼다 - 문장 끝 판정을 자리마다 따로 두지 않는다.
 *
 * 한글 뒤로 좁힌 건 닉네임 안내의 "_ . -"처럼 문장 끝이 아닌 마침표를 건드리지 않으려는 것이다. 대가로 한글로 끝나지 않는
 * 문장(숫자·영문·괄호로 끝난 문장) 뒤에서는 나누지 않는다. lookbehind 대신 캡처 그룹을 쓴 건 빌드 타깃 safari14가 lookbehind를
 * 지원하지 않아서다(Safari 16.4부터, https://caniuse.com/js-regexp-lookbehind). 문구에 이미 든 줄바꿈도 문장 경계로 본다.
 * @example
 * splitSentences('가입을 완료했어요. 메일함을 확인해주세요.') -> ['가입을 완료했어요.', '메일함을 확인해주세요.']
 * splitSentences('약 3.5분 뒤 다시 시도해주세요.') -> ['약 3.5분 뒤 다시 시도해주세요.']
 *
 * @param text 한 문장 이상의 문구
 * @returns 문장 배열. 나눌 곳이 없으면 받은 문구 하나만 든 배열
 */
export function splitSentences(text: string): string[] {
  return text.replace(/([가-힣][.?!])\s+/g, '$1\n').split('\n');
}
