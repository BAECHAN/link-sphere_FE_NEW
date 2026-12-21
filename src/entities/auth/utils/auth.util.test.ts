import { describe, expect, it, vi } from 'vitest';
import { PasswordUtil, SignUpUtil } from '@/entities/auth/utils/auth.util';
import { passwordValidationSchema } from '@/entities/auth/model/auth.schema';
import { ApiError, NetworkError } from '@/shared/types/common.type';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';

describe('PasswordUtil.checkRequirements', () => {
  it.each([
    ['', { minLength: false, letter: false, digit: false, special: false }],
    ['abcdefgh', { minLength: true, letter: true, digit: false, special: false }],
    ['1234567', { minLength: false, letter: false, digit: true, special: false }],
    ['ab1!', { minLength: false, letter: true, digit: true, special: true }],
    // 공백은 정책상 특수문자로 인정된다(스키마의 [^a-zA-Z0-9]와 동일)
    ['ab 1', { minLength: false, letter: true, digit: true, special: true }],
    ['a`', { minLength: false, letter: true, digit: false, special: true }],
    // 한글·이모지는 특수문자가 아니다 - 어차피 ASCII 규칙에서 막히는 입력이다
    ['ab1한', { minLength: false, letter: true, digit: true, special: false }],
    ['ab1😀', { minLength: false, letter: true, digit: true, special: false }],
  ])('%j', (value, expected) => {
    expect(PasswordUtil.checkRequirements(value)).toEqual(expected);
  });
});

describe('PasswordUtil.findViolation', () => {
  it.each([
    ['password1!', null],
    ['password1!한글', 'nonAscii'],
    ['password1!😀', 'nonAscii'],
    ['pass\tword1!', 'nonAscii'],
    [`${'a1!'.repeat(21)}a`, null], // 64자
    [`${'a1!'.repeat(21)}ab`, 'tooLong'], // 65자
    // 둘 다 해당하면 비ASCII를 먼저 알린다
    [`${'a1!'.repeat(22)}한`, 'nonAscii'],
  ])('%j → %s', (value, expected) => {
    expect(PasswordUtil.findViolation(value)).toBe(expected);
  });
});

// BE PasswordStrengthPolicyTest와 같은 예시다 - 기준을 바꾸면 두 표를 함께 고친다(docs/AUTH.md §8-L)
describe('PasswordUtil.isWeak', () => {
  it.each([
    ['같은 글자 3개', 'aaa97x5!'],
    ['같은 글자 3개(대소문자 섞음)', 'aAa97x5!'],
    ['이어지는 숫자', 'blue1234!'],
    ['거꾸로 이어지는 숫자', 'blue9876!'],
    ['9 다음 0', 'blue7890!'],
    ['이어지는 알파벳', 'bcde97!!'],
    ['이어지는 키보드 줄', 'Qwer97!!'],
    ['거꾸로 이어지는 키보드 줄', 'fdsa97!!'],
    ['덩어리 반복', '135135a!'],
    ['글자가 섞인 덩어리 반복', 'x7!x7!ab'],
    ['흔한 단어 뒤에 숫자·특수문자', 'password1!'],
    ['흔한 단어 앞뒤에 숫자·특수문자', '77!Admin!9'],
    ['비슷한 글자로 바꾼 흔한 단어', 'P@ssw0rd!'],
    ['첫 글자를 비슷한 글자로 바꾼 흔한 단어', '@dmin97!'],
    ['한글을 영문 자판으로 친 흔한 단어', 'tkfkdgo97!'],
    ['서비스 이름', 'LinkSphere7!'],
  ])('%s(%s)이면 쉬운 비밀번호다', (_, value) => {
    expect(PasswordUtil.isWeak(value)).toBe(true);
  });

  it.each([
    ['같은 글자 2개', 'aabb97x!'],
    ['이어지는 숫자 3개', 'blue123!'],
    ['2글자 반복', 'x7x7ab!9'],
    ['흔한 단어에 다른 글자를 더함', 'newPassword1!'],
    ['단어 둘', 'TestPass1!'],
    ['단어 셋', 'maple7!River'],
  ])('%s(%s)은 막지 않는다', (_, value) => {
    expect(PasswordUtil.isWeak(value)).toBe(false);
  });

  it.each([
    ['이메일 앞부분이 들어 있다', 'Hong97!!', 'hong@example.com', true],
    ['이메일 앞부분이 4글자보다 짧다', 'kim97x!!', 'kim@example.com', false],
    ['이메일 앞부분이 들어 있지 않다', 'maple7!River', 'hong@example.com', false],
    // 이메일을 아직 안 쓴 가입 폼 - 빈 앞부분은 모든 글자에 들어 있다
    ['이메일이 비어 있다', 'maple7!River', '', false],
    ['이메일에 @가 없다', 'maple7!River', 'maple', true],
  ])('%s: %s + %s → %s', (_, value, email, expected) => {
    expect(PasswordUtil.isWeak(value, email)).toBe(expected);
  });
});

/**
 * 체크리스트 판정(PasswordUtil)과 zod 스키마(passwordValidationSchema)는 따로 쓰였다 - 스키마는
 * 확정된 정책 코드라 그대로 두고(docs/plans/2026-09-30-password-live-feedback.md), 둘의 전체
 * 통과 여부가 같은지를 여기서 전수 비교한다(useWindowGridVirtualizer.test.ts의 복제 판정 대조와
 * 같은 형태). 한쪽 규칙만 바뀌면 이 테스트가 실패한다.
 */
describe('PasswordUtil.isValid ≡ passwordValidationSchema', () => {
  const CLASS_CHARS = { letter: 'aZ', digit: '09', special: '!~' } as const;
  const CLASS_SUBSETS: (keyof typeof CLASS_CHARS)[][] = [
    ['letter'],
    ['digit'],
    ['special'],
    ['letter', 'digit'],
    ['letter', 'special'],
    ['digit', 'special'],
    ['letter', 'digit', 'special'],
  ];
  const LENGTHS = [0, 1, 7, 8, 9, 63, 64, 65, 100];
  const EXTRAS = ['', ' ', '한', '😀', '\t', '\n', '`'];

  const build = (length: number, classes: (keyof typeof CLASS_CHARS)[]) => {
    const pool = classes.map((c) => CLASS_CHARS[c]).join('');

    return Array.from({ length }, (_, i) => pool[i % pool.length]).join('');
  };

  const cases = LENGTHS.flatMap((length) =>
    CLASS_SUBSETS.flatMap((classes) =>
      EXTRAS.map((extra) => {
        const base = build(length, classes);
        const middle = Math.floor(base.length / 2);

        return base.slice(0, middle) + extra + base.slice(middle);
      })
    )
  );

  it('만든 입력에 통과·실패가 둘 다 충분히 섞여 있다(비교가 한쪽으로 쏠리지 않았는지)', () => {
    const passed = cases.filter((value) => passwordValidationSchema.safeParse(value).success);

    expect(cases.length).toBe(LENGTHS.length * CLASS_SUBSETS.length * EXTRAS.length);
    expect(passed.length).toBeGreaterThan(10);
    expect(cases.length - passed.length).toBeGreaterThan(10);
  });

  it.each(cases)('%j', (value) => {
    expect(PasswordUtil.isValid(value)).toBe(passwordValidationSchema.safeParse(value).success);
  });
});

describe('PasswordUtil.resolveRequirementStates', () => {
  const idle = { isTouched: false, isSubmitted: false };

  it('입력 중엔 충족만 초록, 못 채운 건 회색이다(빨강 없음)', () => {
    expect(PasswordUtil.resolveRequirementStates('ab1', idle)).toEqual({
      minLength: 'pending',
      letter: 'met',
      digit: 'met',
      special: 'pending',
    });
  });

  it('칸을 벗어난 뒤엔 못 채운 조건만 빨강이 된다', () => {
    expect(PasswordUtil.resolveRequirementStates('ab1', { ...idle, isTouched: true })).toEqual({
      minLength: 'unmet',
      letter: 'met',
      digit: 'met',
      special: 'unmet',
    });
  });

  it('빈 칸을 지나가기만 했으면 아직 지적하지 않는다', () => {
    const states = PasswordUtil.resolveRequirementStates('', { ...idle, isTouched: true });

    expect(Object.values(states)).toEqual(['pending', 'pending', 'pending', 'pending']);
  });

  it('빈 채로 제출하면 네 조건 모두 빨강이다', () => {
    const states = PasswordUtil.resolveRequirementStates('', { ...idle, isSubmitted: true });

    expect(Object.values(states)).toEqual(['unmet', 'unmet', 'unmet', 'unmet']);
  });
});

// docs/AUTH.md "비밀번호 입력 피드백"의 확인 칸 판정 표와 1:1
describe('PasswordUtil.resolveConfirmStatus', () => {
  const PW = 'Abcdef1!';
  const base = { password: PW, isFocused: true, isLatched: false, isSubmitted: false };

  it.each([
    ['초기(확인 칸 비어 있음)', { ...base, confirm: '' }, 'none'],
    ['빈 채로 제출', { ...base, confirm: '', isSubmitted: true }, 'required'],
    ['입력 중, 아직 짧음', { ...base, confirm: 'Abc' }, 'none'],
    ['글자 수 도달 · 일치', { ...base, confirm: PW }, 'match'],
    ['글자 수 도달 · 불일치', { ...base, confirm: 'Abcdef1?' }, 'mismatch'],
    [
      '불일치를 보여준 뒤 지워서 짧아짐',
      { ...base, confirm: 'Abcdef1', isLatched: true },
      'mismatch',
    ],
    ['불일치를 보여준 뒤 고침', { ...base, confirm: PW, isLatched: true }, 'match'],
    ['짧은 채로 칸을 벗어남', { ...base, confirm: 'Abc', isFocused: false }, 'mismatch'],
    ['일치를 보여준 뒤 다시 편집해 짧아짐', { ...base, confirm: 'Abcdef1' }, 'none'],
    [
      '확인 칸 밖에서 비밀번호를 고침(L.L. Bean 사례)',
      { ...base, password: 'Abcdef1?', confirm: 'Abcdef1?', isFocused: false, isLatched: true },
      'match',
    ],
    ['제출 후 다시 입력', { ...base, confirm: 'A', isSubmitted: true }, 'mismatch'],
    ['비밀번호보다 확인 칸을 먼저 입력', { ...base, password: '', confirm: 'abc' }, 'none'],
    ['자동완성이 두 칸을 채움(포커스 없음)', { ...base, confirm: PW, isFocused: false }, 'match'],
    ['한글은 아직 짧아도 바로 알림', { ...base, confirm: 'ㅁ' }, 'nonAscii'],
    ['한글은 불일치보다 먼저', { ...base, confirm: 'ㅁbcdef1!', isLatched: true }, 'nonAscii'],
    [
      '두 칸에 같은 한글을 쳐도 일치가 아님',
      { ...base, password: 'ㅁbcdef1!', confirm: 'ㅁbcdef1!' },
      'nonAscii',
    ],
    ['비밀번호 칸이 비어도 한글은 알림', { ...base, password: '', confirm: 'ㅁ' }, 'nonAscii'],
  ] as const)('%s', (_, input, expected) => {
    expect(PasswordUtil.resolveConfirmStatus(input)).toBe(expected);
  });
});

describe('SignUpUtil.resolveSubmitError', () => {
  // 실제 BE ErrorResponse는 status를 바디에도 담는다 - 바디에 status가 없으면 ApiError.status가 undefined가 되어
  // 409 분기가 무력화된다(client.ts가 바디로 ApiError를 만든다)
  const apiError = (status: number, code: string) =>
    new ApiError({ status, code, message: 'internal english message', timestamp: '' });

  it('닉네임 중복(DUPLICATE_NICKNAME)이면 이메일이 아닌 닉네임 전용 메시지다', () => {
    expect(
      SignUpUtil.resolveSubmitError(apiError(409, SERVER_ERROR_CODE.DUPLICATE_NICKNAME))
    ).toEqual({
      reason: 'duplicateNickname',
      message: TEXTS.messages.error.nicknameDuplicate,
    });
  });

  it('그 밖의 409(DUPLICATE_MEMBER)는 이메일 중복이다', () => {
    expect(SignUpUtil.resolveSubmitError(apiError(409, 'DUPLICATE_MEMBER'))).toEqual({
      reason: 'duplicateEmail',
      message: TEXTS.messages.error.accountCreateFailedDuplicateAccount,
    });
  });

  it('서버가 쉬운 비밀번호라고 거절하면 그 이유를 알린다', () => {
    expect(SignUpUtil.resolveSubmitError(apiError(400, SERVER_ERROR_CODE.WEAK_PASSWORD))).toEqual({
      reason: 'weakPassword',
      message: TEXTS.validation.passwordWeak,
    });
  });

  // BE는 같은 네트워크에서 1시간에 5번까지만 가입을 받는다
  it('횟수 한도(429)에 걸리면 다시 할 수 있는 시각을 알린다', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T15:37:00+09:00'));

    const error = apiError(429, 'RATE_LIMIT_EXCEEDED');

    error.retryAfterSeconds = 1380;

    expect(SignUpUtil.resolveSubmitError(error)).toEqual({
      reason: 'rateLimited',
      message: '요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.',
    });

    vi.useRealTimers();
  });

  it('서버가 바빠 남은 시간을 모르는 429면 "잠시 후"로 안내한다', () => {
    expect(SignUpUtil.resolveSubmitError(apiError(429, '429'))).toEqual({
      reason: 'rateLimited',
      message: TEXTS.messages.error.rateLimited,
    });
  });

  it.each([
    ['연결 끊김', new NetworkError()],
    ['504', apiError(504, 'GATEWAY_TIMEOUT')],
  ])('%s는 가입됐는지 모른다고 안내한다', (_, error) => {
    expect(SignUpUtil.resolveSubmitError(error)).toEqual({
      reason: 'outcomeUnknown',
      message: TEXTS.messages.error.accountCreateOutcomeUnknown,
    });
  });

  it.each([
    ['서버 오류', apiError(500, SERVER_ERROR_CODE.INTERNAL_SERVER_ERROR)],
    // ApiError·NetworkError가 아닌 실패 - 이 분기가 없으면 버튼만 다시 활성화되고 아무 안내 없이 끝난다
    ['알 수 없는 오류', new TypeError('boom')],
  ])('%s는 일반 실패다', (_, error) => {
    expect(SignUpUtil.resolveSubmitError(error)).toEqual({
      reason: 'failed',
      message: TEXTS.messages.error.accountCreateFailed,
    });
  });
});
