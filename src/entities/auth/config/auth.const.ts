/** 비밀번호 칸 아래 체크리스트(PasswordRequirementList)에 그리는 조건과 그 순서 */
export const PASSWORD_REQUIREMENTS = ['minLength', 'letter', 'digit', 'special'] as const;

export type PasswordRequirement = (typeof PASSWORD_REQUIREMENTS)[number];

/** 같은 줄에서 이어지는 네 글자(거꾸로 포함)가 들어 있으면 쉬운 비밀번호다(PasswordUtil.isWeak) */
export const WEAK_SEQUENCE_ROWS = [
  '01234567890',
  'abcdefghijklmnopqrstuvwxyz',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
] as const;

export const WEAK_SEQUENCE_LENGTH = 4;

/** 이메일 앞부분이 이보다 짧으면 비밀번호에 들어 있어도 막지 않는다 - 짧은 글자는 우연히 겹친다 */
export const EMAIL_ID_MIN_LENGTH = 4;

/** 흔한 단어를 비슷한 글자로 바꿔 쓴 것도 같은 단어로 본다(P@ssw0rd) */
export const LOOKALIKE_LETTERS: Record<string, string> = {
  a: '[a@4]',
  e: '[e3]',
  i: '[i1!]',
  l: '[l1]',
  o: '[o0]',
  s: '[s$5]',
  t: '[t7]',
};

/**
 * 숫자·특수문자만 붙이면 쉬운 비밀번호가 되는 단어. 우리가 고른 목록이고 BE PasswordStrengthPolicy와 같다 - 한쪽을 바꾸면
 * 함께 고친다(docs/AUTH.md §8-L). 끝의 여섯은 한글을 영문 자판으로 친 것이다(안녕·사랑·사랑해·비밀번호 등)
 */
export const COMMON_PASSWORD_WORDS = [
  'password',
  'passwd',
  'pass',
  'pwd',
  'admin',
  'administrator',
  'root',
  'master',
  'manager',
  'user',
  'guest',
  'test',
  'tester',
  'login',
  'welcome',
  'hello',
  'secret',
  'security',
  'default',
  'changeme',
  'letmein',
  'computer',
  'internet',
  'iloveyou',
  'love',
  'lovely',
  'happy',
  'angel',
  'princess',
  'sunshine',
  'dragon',
  'monkey',
  'shadow',
  'superman',
  'batman',
  'football',
  'baseball',
  'soccer',
  'abc',
  'qwe',
  'asd',
  'zxc',
  'qazwsx',
  'linksphere',
  'link',
  'google',
  'naver',
  'kakao',
  'samsung',
  'apple',
  'korea',
  'seoul',
  'sarang',
  'saranghae',
  'dkssud',
  'dkssudgktpdy',
  'tkfkd',
  'tkfkdgo',
  'qlalfqjsgh',
  'qlqjs',
] as const;
