import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 판정 규칙을 여기서 검증한다(선례: pr-body.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import {
  decideActions,
  evaluateIssue,
  LABEL,
  parseIssueBody,
  renderStatusComment,
  renderUnlabeledNote,
  STATUS_MARKER,
} from '../../../scripts/lib/manual-check.js';

const BODY = `## 무엇을 확인하나

북마크 시트 뒤로가기 변경이 배포된 뒤 Android 폰 Chrome에서 본다.

## 왜 사람이 봐야 하나

- 자동 검사는 실제 Android 뒤로 버튼을 누르지 못한다.

## 확인 항목

확인할 빌드: 890e4c5 이후

1. 피드에서 북마크 버튼을 눌러 시트를 띄우고 하단 뒤로 버튼을 누른다
   - 기대: 시트만 닫히고 피드는 그대로다
   - 적을 것: 뒤로 버튼을 누른 뒤 보이는 화면
2. 시트에서 "새 폴더 만들기"를 눌러 이름을 쓴다
   - 기대: 키보드가 올라와도 입력 줄이 보인다
   - 적을 것: 키보드가 뜬 뒤 입력 줄과 버튼이 보이는지

## 결과에 따라

- 1에서 페이지가 뒤로 가면 원인부터 조사한다.
`;

const OWNER = { authorAssociation: 'OWNER', userType: 'User' } as const;
const acceptAnyBuild = () => null;

function comment(
  body: string,
  overrides: Partial<Parameters<typeof evaluateIssue>[0]['comments'][number]> = {}
) {
  return { body, url: `https://example.test/c/${body.length}`, ...OWNER, ...overrides };
}

describe('parseIssueBody', () => {
  it('형식이 맞는 본문에서 확인할 빌드와 단계를 뽑는다', () => {
    const parsed = parseIssueBody(BODY);

    expect(parsed.problems).toEqual([]);
    expect(parsed.requiredBuild).toBe('890e4c5');
    expect(parsed.steps).toEqual([
      {
        number: 1,
        action: '피드에서 북마크 버튼을 눌러 시트를 띄우고 하단 뒤로 버튼을 누른다',
        expectation: '시트만 닫히고 피드는 그대로다',
      },
      {
        number: 2,
        action: '시트에서 "새 폴더 만들기"를 눌러 이름을 쓴다',
        expectation: '키보드가 올라와도 입력 줄이 보인다',
      },
    ]);
  });

  it('"확인할 빌드: 없음"이면 빌드를 요구하지 않는다', () => {
    const parsed = parseIssueBody(BODY.replace('확인할 빌드: 890e4c5 이후', '확인할 빌드: 없음'));

    expect(parsed.problems).toEqual([]);
    expect(parsed.requiredBuild).toBeNull();
  });

  it('필수 절이 없거나 비어 있으면 형식 오류다', () => {
    const withoutWhy = BODY.replace(
      '## 왜 사람이 봐야 하나\n\n- 자동 검사는 실제 Android 뒤로 버튼을 누르지 못한다.\n\n',
      ''
    );
    const emptyWhy = BODY.replace('- 자동 검사는 실제 Android 뒤로 버튼을 누르지 못한다.', '');

    expect(parseIssueBody(withoutWhy).problems).toEqual([
      expect.stringContaining('"## 왜 사람이 봐야 하나" 절이 없습니다'),
    ]);
    expect(parseIssueBody(emptyWhy).problems).toEqual([
      expect.stringContaining('"## 왜 사람이 봐야 하나" 절이 비어 있습니다'),
    ]);
  });

  it('빈 본문(null)은 필수 절이 모두 없다고 본다', () => {
    expect(parseIssueBody(null).problems).toHaveLength(4);
  });

  it('확인할 빌드 줄이 없으면 형식 오류다', () => {
    const parsed = parseIssueBody(BODY.replace('확인할 빌드: 890e4c5 이후\n', ''));

    expect(parsed.problems).toEqual([expect.stringContaining('"확인할 빌드:" 줄이 없습니다')]);
  });

  it('단계가 없으면 형식 오류다', () => {
    const body = BODY.replace(/\n1\. [\s\S]*?(?=\n## 결과에 따라)/, '\n');

    expect(parseIssueBody(body).problems).toEqual([
      expect.stringContaining('번호 붙은 단계가 없습니다'),
    ]);
  });

  it('번호가 1부터 이어지지 않으면 형식 오류다', () => {
    const body = BODY.replace('\n2. 시트에서', '\n3. 시트에서');

    expect(parseIssueBody(body).problems).toEqual([
      expect.stringContaining('단계 번호는 1부터 차례로'),
    ]);
  });

  it('단계에 기대가 빠지면 형식 오류다', () => {
    const body = BODY.replace('   - 기대: 키보드가 올라와도 입력 줄이 보인다\n', '');

    expect(parseIssueBody(body).problems).toEqual([
      expect.stringContaining('2번 단계에 "기대:"가 없습니다'),
    ]);
  });

  it('"적을 것:" 줄은 없어도 된다(예전 본문처럼 있어도 형식 오류가 아니다)', () => {
    const withoutToRecord = BODY.replace(/ {3}- 적을 것: .*\n/g, '');

    expect(withoutToRecord).not.toContain('적을 것');
    expect(parseIssueBody(withoutToRecord).problems).toEqual([]);
    expect(parseIssueBody(BODY).problems).toEqual([]);
  });
});

describe('evaluateIssue', () => {
  it('답이 빠진 단계가 있으면 incomplete이고 남은 단계를 알려 준다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [comment('빌드: cbc937c\n1. 통과 — 시트만 닫혔고 피드 스크롤 위치도 그대로')],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('incomplete');
    expect(result.missing).toEqual([2]);
    expect(result.answers[0]).toMatchObject({
      number: 1,
      verdict: '통과',
      observation: '시트만 닫혔고 피드 스크롤 위치도 그대로',
      build: 'cbc937c',
    });
    expect(result.answers[1]).toBeNull();
  });

  it('구분 기호가 하이픈·콜론이거나 없어도, 빌드 값에 백틱이 있어도 답으로 읽는다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: `CBC937C`\n1. 통과 - 시트만 닫히고 피드 그대로\n2) 실패: 키보드가 입력 줄을 가림'
        ),
      ],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('failed');
    expect(result.failed).toEqual([2]);
    expect(result.answers[0]).toMatchObject({ verdict: '통과', build: 'cbc937c' });
    expect(result.answers[1]).toMatchObject({
      verdict: '실패',
      observation: '키보드가 입력 줄을 가림',
    });
  });

  it('번호 줄 다음 줄은 빈 줄이 나올 때까지 그 단계의 본 것에 이어 붙인다', () => {
    // 폰에서 여러 줄 값을 붙여 넣은 답(#698). 이어지는 줄을 버리면 본 것이 첫 줄에서 끊긴다
    const result = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: cbc937c\n1. 통과 — 제목 칸: 알배기\n서울 마포구 독막로3길 35 2층\n / 안내: 옮겼어요\n2. 통과 — 입력 줄과 버튼이 다 보임\n\n내일 iOS도 볼게요'
        ),
      ],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('passed');
    expect(result.answers[0]).toMatchObject({
      verdict: '통과',
      observation: '제목 칸: 알배기 서울 마포구 독막로3길 35 2층 / 안내: 옮겼어요',
    });
    expect(result.answers[1]).toMatchObject({ observation: '입력 줄과 버튼이 다 보임' });
  });

  it('이어 붙인 줄에 판정 낱말이 있어도 판정은 번호 줄에서만 읽는다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n실패 — 처음엔 안 닫혔지만 새로고침 뒤 닫힘\n2. 통과 — 입력 줄과 버튼이 다 보임'
        ),
      ],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('passed');
    expect(result.answers[0]).toMatchObject({
      verdict: '통과',
      observation: '시트만 닫히고 피드 그대로 실패 — 처음엔 안 닫혔지만 새로고침 뒤 닫힘',
    });
  });

  it('첫 줄에 본 것이 없어도 다음 줄에 적었으면 답으로 센다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [comment('빌드: cbc937c\n1. 통과 —\n시트만 닫히고 피드 그대로')],
      checkBuild: acceptAnyBuild,
    });

    expect(result.answers[0]).toMatchObject({
      verdict: '통과',
      observation: '시트만 닫히고 피드 그대로',
    });
  });

  it('모든 단계가 통과로 답해지면 passed다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 통과 — 입력 줄과 버튼이 다 보임'
        ),
      ],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('passed');
    expect(result.missing).toEqual([]);
    expect(result.failed).toEqual([]);
  });

  it('본문 형식이 틀리면 답이 있어도 malformed다', () => {
    const result = evaluateIssue({
      body: BODY.replace('확인할 빌드: 890e4c5 이후\n', ''),
      comments: [comment('빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로')],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('malformed');
    expect(result.bodyProblems).toHaveLength(1);
  });

  it('저장소 주인이 아닌 사람·봇의 댓글과 상태 댓글은 답으로 세지 않는다', () => {
    const answers =
      '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 통과 — 입력 줄과 버튼이 다 보임';
    const result = evaluateIssue({
      body: BODY,
      comments: [
        comment(answers, { authorAssociation: 'NONE' }),
        comment(answers, { authorAssociation: 'CONTRIBUTOR' }),
        comment(answers, { userType: 'Bot' }),
        comment(`${STATUS_MARKER}\n${answers}`),
      ],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('incomplete');
    expect(result.missing).toEqual([1, 2]);
    expect(result.rejected).toEqual([]);
  });

  it('빌드 줄이 없는 댓글의 답은 세지 않고 이유와 그 댓글 주소를 남긴다', () => {
    const answer = comment('1. 통과 — 시트만 닫히고 피드 그대로');
    const result = evaluateIssue({ body: BODY, comments: [answer], checkBuild: acceptAnyBuild });

    expect(result.missing).toEqual([1, 2]);
    expect(result.rejected).toEqual([
      { url: answer.url, reason: expect.stringContaining('"빌드:" 줄이 없습니다') as string },
    ]);
  });

  it('빌드 대조가 거절한 댓글의 답은 세지 않고 그 이유를 남긴다', () => {
    const checkBuild = vi.fn(() => '확인할 빌드(890e4c5)보다 앞선 빌드입니다');
    const result = evaluateIssue({
      body: BODY,
      comments: [comment('빌드: 1111111\n1. 통과 — 시트만 닫히고 피드 그대로')],
      checkBuild,
    });

    expect(checkBuild).toHaveBeenCalledWith('1111111', '890e4c5');
    expect(result.missing).toEqual([1, 2]);
    expect(result.rejected.map(({ reason }) => reason)).toEqual([
      expect.stringContaining('앞선 빌드'),
    ]);
  });

  it('"확인할 빌드: 없음"이면 빌드 줄 없이도 답을 세고 빌드를 대조하지 않는다', () => {
    const checkBuild = vi.fn(() => '불려서는 안 된다');
    const result = evaluateIssue({
      body: BODY.replace('확인할 빌드: 890e4c5 이후', '확인할 빌드: 없음'),
      comments: [
        comment('1. 통과 — 시트만 닫히고 피드 그대로\n2. 통과 — 입력 줄과 버튼이 다 보임'),
      ],
      checkBuild,
    });

    expect(checkBuild).not.toHaveBeenCalled();
    expect(result.status).toBe('passed');
    expect(result.answers[0]).toMatchObject({ build: null });
  });

  it('판정이 통과·실패가 아니거나 실패 이유가 5자 미만이면 그 답을 세지 않는다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [comment('빌드: cbc937c\n1. 확인함 — 시트만 닫히고 피드 그대로\n2. 실패 — 안 됨')],
      checkBuild: acceptAnyBuild,
    });

    expect(result.missing).toEqual([1, 2]);
    expect(result.rejected.map(({ reason }) => reason)).toEqual([
      expect.stringContaining('1번: 판정은 "통과"나 "실패"'),
      expect.stringContaining('2번: 무엇이 달랐는지 5자 이상'),
    ]);
  });

  describe('번호 없는 판정 줄', () => {
    const evaluate = (...texts: string[]) =>
      evaluateIssue({
        body: BODY,
        comments: texts.map((text) => comment(text)),
        checkBuild: acceptAnyBuild,
      });
    const verdicts = (result: ReturnType<typeof evaluate>) =>
      result.answers.map((answer) => answer?.verdict ?? null);

    it('빌드 줄과 "통과" 한마디면 모든 단계가 통과다', () => {
      const result = evaluate('빌드: cbc937c\n통과');

      expect(result.status).toBe('passed');
      expect(verdicts(result)).toEqual(['통과', '통과']);
      expect(result.answers[0]).toMatchObject({ observation: '', build: 'cbc937c' });
      expect(result.rejected).toEqual([]);
    });

    it('"모두 통과"·"전부 통과"도 "통과" 한마디와 같게 읽는다', () => {
      // 첫 줄은 #787에 실제로 달린 답
      for (const text of [
        '3551c15\n모두 통과',
        '빌드: 3551c15\n전부 통과',
        '빌드: 3551c15\n모두통과',
      ]) {
        const result = evaluate(text);

        expect(result.status, text).toBe('passed');
        expect(verdicts(result), text).toEqual(['통과', '통과']);
        expect(result.answers[0], text).toMatchObject({ observation: '', build: '3551c15' });
        expect(result.rejected, text).toEqual([]);
      }

      expect(evaluate('빌드: 3551c15\n모두 통과 — 잘 됨').answers[0]).toMatchObject({
        observation: '잘 됨',
      });
    });

    it('"모두 통과"와 함께 실패를 적으면 "통과"와 같은 규칙으로 이슈를 닫지 않는다', () => {
      const numbered = evaluate('빌드: cbc937c\n모두 통과\n2. 실패 — 키보드가 안 닫힘');

      expect(numbered.status).toBe('failed');
      expect(verdicts(numbered)).toEqual(['통과', '실패']);

      const unreadable = evaluate('빌드: cbc937c\n모두 통과\n2번 실패 — 키보드가 안 닫힘');

      expect(unreadable.missing).toEqual([1, 2]);
      expect(unreadable.rejected.map(({ reason }) => reason)).toEqual([
        expect.stringContaining('2. 실패 — '),
      ]);
    });

    it('번호로 적은 단계는 그 줄의 판정을 따르고 나머지만 "통과"로 채운다', () => {
      // 빈 줄로 나누면 "통과"가 아래에 있어도 같다
      for (const text of [
        '빌드: cbc937c\n통과\n2. 실패 — 키보드가 안 닫힘',
        '빌드: cbc937c\n2. 실패 — 키보드가 안 닫힘\n\n통과',
      ]) {
        const result = evaluate(text);

        expect(result.status, text).toBe('failed');
        expect(verdicts(result), text).toEqual(['통과', '실패']);
        expect(result.answers[1], text).toMatchObject({ observation: '키보드가 안 닫힘' });
      }
    });

    it('번호로 적었지만 세지 않은 단계는 "통과"로 채우지 않고 남겨 둔다', () => {
      const result = evaluate('빌드: cbc937c\n통과\n2. 실패');

      expect(result.status).toBe('incomplete');
      expect(result.missing).toEqual([2]);
      expect(result.rejected.map(({ reason }) => reason)).toEqual([
        expect.stringContaining('2번: 무엇이 달랐는지'),
      ]);
    });

    it('본문에 없는 번호로 실패를 적으면 나머지도 "통과"로 채우지 않는다', () => {
      // 번호를 잘못 적은 실패가 버려진 채 이슈가 닫히면 안 된다
      const result = evaluate('빌드: cbc937c\n통과\n5. 실패 — 키보드가 안 닫힘');

      expect(result.missing).toEqual([1, 2]);
      expect(result.rejected.map(({ reason }) => reason)).toEqual([
        expect.stringContaining('5번: 본문에 없는 단계'),
      ]);
    });

    it('번호 줄 바로 다음의 "통과"는 그 단계의 설명으로 이어져 실패를 덮지 않는다', () => {
      const result = evaluate('빌드: cbc937c\n2. 실패 — 키보드가 안 닫힘\n통과');

      expect(result.missing).toEqual([1]);
      expect(verdicts(result)).toEqual([null, '실패']);
    });

    it('번호 없는 "실패"는 나머지 단계를 모두 실패로 세고, 이유가 짧으면 한 번만 알린다', () => {
      const failed = evaluate('빌드: cbc937c\n실패 — 키보드가 그대로\n남아 있음');

      expect(failed.status).toBe('failed');
      expect(failed.failed).toEqual([1, 2]);
      expect(failed.answers[0]).toMatchObject({ observation: '키보드가 그대로 남아 있음' });

      const withoutReason = evaluate('빌드: cbc937c\n실패');

      expect(withoutReason.missing).toEqual([1, 2]);
      expect(withoutReason.rejected.map(({ reason }) => reason)).toEqual([
        expect.stringContaining('무엇이 달랐는지 5자 이상'),
      ]);
    });

    it('"통과"와 "실패"가 함께 있으면 순서와 상관없이 실패로 센다', () => {
      for (const text of [
        '빌드: cbc937c\n통과\n실패 — 2번 키보드가 안 닫힘',
        '빌드: cbc937c\n실패 — 2번 키보드가 안 닫힘\n통과',
      ]) {
        expect(evaluate(text).failed, text).toEqual([1, 2]);
      }
    });

    it('고친 뒤 새 댓글의 "통과"는 앞선 실패를 덮는다', () => {
      const result = evaluate(
        '빌드: cbc937c\n통과\n2. 실패 — 키보드가 안 닫힘',
        '빌드: dddd444\n통과'
      );

      expect(result.status).toBe('passed');
      expect(result.answers[1]).toMatchObject({ verdict: '통과', build: 'dddd444' });
    });

    it('빌드 줄이 없으면 "통과"도 세지 않고 이유를 남긴다', () => {
      const result = evaluate('통과');

      expect(result.missing).toEqual([1, 2]);
      expect(result.rejected.map(({ reason }) => reason)).toEqual([
        expect.stringContaining('"빌드:" 줄이 없습니다'),
      ]);
    });

    it('빌드 줄이 없어도 실패는 세고, 함께 적은 통과는 세지 않고 이유를 한 번만 남긴다', () => {
      const failedOnly = evaluate('2. 실패 — 키보드가 안 닫힘');

      expect(failedOnly.failed).toEqual([2]);
      expect(failedOnly.answers[1]).toMatchObject({ verdict: '실패', build: null });
      expect(failedOnly.rejected).toEqual([]);

      const mixed = evaluate('1. 통과\n2. 실패 — 키보드가 안 닫힘');

      expect(mixed.failed).toEqual([2]);
      expect(mixed.missing).toEqual([1]);
      expect(mixed.rejected.map(({ reason }) => reason)).toEqual([
        expect.stringContaining('"빌드:" 줄이 없습니다'),
      ]);
    });

    it('빌드 줄 없이 통과와 번호로 읽히지 않는 실패를 함께 적으면 체크박스가 아니라 실패를 적는 법을 알린다', () => {
      const reasons = evaluate('통과\n2번 실패 — 키보드가 안 닫힘').rejected.map(
        ({ reason }) => reason
      );

      expect(reasons).toEqual([expect.stringContaining('2. 실패 — ')]);
      expect(reasons[0]).not.toContain('체크박스');
    });

    it('빌드 줄이 없어도 판정이 없는 줄은 통과로 보지 않고 판정을 적으라고 알린다', () => {
      const result = evaluate('1. 확인함\n2. 실패 — 키보드가 안 닫힘');

      expect(result.failed).toEqual([2]);
      expect(result.rejected.map(({ reason }) => reason)).toEqual([
        expect.stringContaining('1번: 판정은'),
      ]);
    });

    it('빌드 줄 없이 번호 없는 실패를 적으면, 통과라고 적은 단계는 실패로 채우지 않는다', () => {
      const result = evaluate('1. 통과\n\n실패 — 나머지는 다 안 됨');

      expect(result.failed).toEqual([2]);
      expect(result.missing).toEqual([1]);
    });

    it('"빌드:" 없이 값만 적은 줄도 빌드로 읽는다', () => {
      // #725에 실제로 달린 답. 빌드로 읽은 뒤의 값 모양 줄은 본 것으로 남긴다
      const result = evaluate('c4c900c\n1. 통과\n2. 실패 — 엉뚱한 번호가 들어감\n1234567');

      expect(result.rejected).toEqual([]);
      expect(result.answers).toMatchObject([
        { verdict: '통과', build: 'c4c900c' },
        { verdict: '실패', build: 'c4c900c', observation: '엉뚱한 번호가 들어감 1234567' },
      ]);
      expect(evaluate('c4c900c\n통과').status).toBe('passed');
    });

    it('"통과했어요"처럼 이어진 말이나 문장은 판정으로 읽지 않고, 빌드 줄이 있으면 이유를 남긴다', () => {
      for (const text of [
        '통과했어요',
        '통과 기준이 뭐지?',
        '잘되네',
        '모두 통과했어요',
        '모두 통과 기준이 뭐지?',
        '거의 모두 통과',
        '모두 실패',
      ]) {
        // 빌드 줄이 없으면 답이 아니라 메모다
        expect(evaluate(text).rejected, text).toEqual([]);

        const result = evaluate(`빌드: cbc937c\n${text}`);

        expect(result.missing, text).toEqual([1, 2]);
        expect(
          result.rejected.map(({ reason }) => reason),
          text
        ).toEqual([expect.stringContaining('판정을 읽지 못했습니다')]);
      }
    });

    it('"통과"와 함께 번호로 읽히지 않는 실패가 있으면 통과로 세지 않고 적는 법을 알린다', () => {
      // 실패를 적은 댓글이 이슈를 닫으면 안 된다
      for (const text of [
        '통과\n2번 실패 — 키보드가 안 닫힘',
        '통과\n\n2번은 실패했어요',
        '통과 — 2번만 실패',
      ]) {
        const result = evaluate(`빌드: cbc937c\n${text}`);

        expect(result.missing, text).toEqual([1, 2]);
        expect(
          result.rejected.map(({ reason }) => reason),
          text
        ).toEqual([expect.stringContaining('2. 실패 — ')]);
      }
    });
  });

  it('틀의 자리표시(꺾쇠 안 한글, 띄어 쓴 말줄임표, 콜론 뒤 말줄임표)가 남은 답은 세지 않는다', () => {
    // #698 첫 답은 안내 틀을 그대로 붙여 값 없이 통과했다
    const rejectedAnswers = [
      '1. 통과 — URL 칸: https://naver.me/x 제목 칸: … / 안내: 옮겼어요',
      '1. 통과 — 링크 누르니 네이버 지도 … 화면',
      '1. 통과 — 링크 누르니 네이버 지도 ... 화면',
      '1. 통과 — <본 것>',
      '1. 통과 — 제목 칸:...',
    ];

    for (const answer of rejectedAnswers) {
      const result = evaluateIssue({
        body: BODY,
        comments: [comment(`빌드: cbc937c\n${answer}`)],
        checkBuild: acceptAnyBuild,
      });

      expect(result.answers[0], answer).toBeNull();
      expect(
        result.rejected.map(({ reason }) => reason),
        answer
      ).toEqual([expect.stringContaining('1번: 자리표시')]);
    }
  });

  it('글자에 붙은 말줄임표·영문 꺾쇠·괄호는 실제 관찰로 보고 센다', () => {
    const countedAnswers = [
      "1. 통과 — 토스트 '불러오는 중…'이 떴다가 사라짐",
      '1. 통과 — 주소창에 naver.me/… 로 잘려 보임',
      '1. 통과 — 탭 제목 <title>이 글 제목으로 바뀜',
      '1. 통과 — 제목 칸: 알배기 (망원) 독막로3길',
    ];

    for (const answer of countedAnswers) {
      const result = evaluateIssue({
        body: BODY,
        comments: [comment(`빌드: cbc937c\n${answer}`)],
        checkBuild: acceptAnyBuild,
      });

      expect(result.answers[0], answer).toMatchObject({ verdict: '통과' });
      expect(result.rejected, answer).toEqual([]);
    }
  });

  it('본문에 없는 단계 번호의 답은 세지 않는다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [comment('빌드: cbc937c\n3. 통과 — 세 번째 단계도 잘 됐음')],
      checkBuild: acceptAnyBuild,
    });

    expect(result.rejected.map(({ reason }) => reason)).toEqual([
      expect.stringContaining('3번: 본문에 없는 단계'),
    ]);
  });

  it('같은 단계에 답이 여럿이면 가장 늦은 답을 센다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 실패 — 키보드가 입력 줄을 가림'
        ),
        comment('빌드: dddd444\n2. 통과 — 고친 뒤 입력 줄이 다 보임'),
      ],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('passed');
    expect(result.answers[1]).toMatchObject({ verdict: '통과', build: 'dddd444' });
  });

  it('늦게 온 답이 세지 않는 답이면 앞선 답을 덮지 않는다', () => {
    const result = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 실패 — 키보드가 입력 줄을 가림'
        ),
        comment('2. 통과 — 고친 뒤 입력 줄이 다 보임'),
      ],
      checkBuild: acceptAnyBuild,
    });

    expect(result.status).toBe('failed');
    expect(result.answers[1]).toMatchObject({ verdict: '실패' });
    expect(result.rejected).toHaveLength(1);
  });

  it('확인할 빌드가 main에 없는 값이면 답을 기다리지 않고 본문 형식 오류로 본다', () => {
    const checkRequiredBuild = vi.fn(() => '확인할 빌드(890e4c5)를 저장소에서 찾지 못했습니다');
    const result = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 통과 — 입력 줄과 버튼이 다 보임'
        ),
      ],
      checkBuild: acceptAnyBuild,
      checkRequiredBuild,
    });

    expect(checkRequiredBuild).toHaveBeenCalledWith('890e4c5');
    expect(result.status).toBe('malformed');
    expect(result.bodyProblems).toEqual(['확인할 빌드(890e4c5)를 저장소에서 찾지 못했습니다']);
  });

  it('"확인할 빌드: 없음"이면 확인할 빌드를 저장소와 대조하지 않는다', () => {
    const checkRequiredBuild = vi.fn(() => '불려서는 안 된다');
    const result = evaluateIssue({
      body: BODY.replace('확인할 빌드: 890e4c5 이후', '확인할 빌드: 없음'),
      comments: [],
      checkBuild: acceptAnyBuild,
      checkRequiredBuild,
    });

    expect(checkRequiredBuild).not.toHaveBeenCalled();
    expect(result.status).toBe('incomplete');
  });
});

describe('상태 댓글의 체크박스', () => {
  const LIVE_BUILD = '00f0f8951e7ab4004204b0f57158539e0668b335';
  const LATER_BUILD = '7eab91f8000000000000000000000000000000ab';
  const TICKED_AT = '2026-12-21T03:00:00Z';
  const STATUS_URL = 'https://example.test/c/status';
  const OPENED = { name: 'issues', action: 'opened', state: 'open', labelRemoved: false } as const;

  type Comments = Parameters<typeof evaluateIssue>[0]['comments'];

  const evaluate = (
    comments: Comments,
    overrides: Partial<Parameters<typeof evaluateIssue>[0]> = {}
  ) =>
    evaluateIssue({
      body: BODY,
      comments,
      checkBuild: acceptAnyBuild,
      liveBuild: LIVE_BUILD,
      ...overrides,
    });
  const render = (evaluation: ReturnType<typeof evaluateIssue>) =>
    renderStatusComment(evaluation, decideActions(evaluation, OPENED));
  const statusComment = (body: string, overrides: Partial<Comments[number]> = {}) =>
    comment(body, {
      url: STATUS_URL,
      login: 'github-actions[bot]',
      userType: 'Bot',
      authorAssociation: 'CONTRIBUTOR',
      updatedAt: TICKED_AT,
      ...overrides,
    });
  // 검사가 실제로 그린 댓글에서 사용자가 칸을 누른 것과 같은 글자 변화를 준다
  const tick = (body: string) => body.replace('- [ ] ', '- [x] ');
  const untick = (body: string) => body.replace('- [x] ', '- [ ] ');
  const empty = render(evaluate([]));
  const ticked = statusComment(tick(empty));
  const answerAt = (body: string, updatedAt: string) => comment(body, { updatedAt });

  it('답을 기다리는 댓글에는 빈 칸과 지금 운영 버전이 보이고, 누르기 전에는 답이 없다', () => {
    expect(empty).toMatch(/^- \[ \] /m);
    expect(empty).toContain('`00f0f89`');
    expect(evaluate([statusComment(empty)]).status).toBe('incomplete');
  });

  it('누르면 모든 단계가 통과이고, 누른 때의 운영 버전을 빌드로 적는다', () => {
    const checkBuild = vi.fn(() => null);
    const result = evaluate([ticked], { checkBuild });

    expect(checkBuild).toHaveBeenCalledWith(LIVE_BUILD, '890e4c5');
    expect(result.status).toBe('passed');
    expect(result.answers).toMatchObject([
      { verdict: '통과', build: '00f0f89', url: STATUS_URL },
      { verdict: '통과', build: '00f0f89', url: STATUS_URL },
    ]);

    const text = render(result);

    expect(text).toMatch(/^- \[x\] /m);
    expect(text).toContain('체크를 풀면 다시 열립니다');
  });

  it('다시 그린 댓글을 나중에 읽어도 누른 시각과 빌드가 그대로다', () => {
    const redrawn = statusComment(render(evaluate([ticked])), {
      updatedAt: '2026-12-21T09:00:00Z',
    });
    const later = evaluate([redrawn], { liveBuild: LATER_BUILD });

    expect(later.tick).toEqual({ url: STATUS_URL, at: TICKED_AT, build: LIVE_BUILD });
    expect(later.answers[0]).toMatchObject({ build: '00f0f89' });
    expect(evaluate([redrawn], { liveBuild: null }).status).toBe('passed');
    expect(render(later)).toBe(redrawn.body);
  });

  it('브라우저가 줄 끝을 CRLF로 바꿔 저장해도 읽는다', () => {
    const redrawn = render(evaluate([ticked])).replace(/\n/g, '\r\n');

    expect(evaluate([statusComment(redrawn)], { liveBuild: LATER_BUILD }).tick).toEqual({
      url: STATUS_URL,
      at: TICKED_AT,
      build: LIVE_BUILD,
    });
  });

  it('운영 버전을 못 읽었으면 세지 않고 칸을 비운 뒤 이유를 적는다', () => {
    const result = evaluate([ticked], { liveBuild: null });

    expect(result.status).toBe('incomplete');
    expect(result.tick).toBeNull();
    expect(result.rejected).toEqual([
      {
        url: STATUS_URL,
        reason: expect.stringContaining('운영에 배포된 버전을 읽지 못했습니다') as string,
      },
    ]);
    expect(render(result)).toMatch(/^- \[ \] /m);
    expect(render(result)).toContain('운영에 배포된 버전을 읽지 못했습니다');
  });

  it('운영 버전에 확인할 변경이 아직 없으면 세지 않고 칸을 비운 뒤 이유를 적는다', () => {
    const result = evaluate([ticked], {
      checkBuild: () => '확인할 빌드가 들어가기 전의 빌드입니다',
    });

    expect(result.status).toBe('incomplete');
    expect(result.rejected.map(({ reason }) => reason)).toEqual([
      expect.stringMatching(/00f0f89.*890e4c5.*아직 없습니다/),
    ]);
    expect(render(result)).toMatch(/^- \[ \] /m);
  });

  it('"확인할 빌드: 없음"이면 운영 버전을 못 읽어도 통과로 센다', () => {
    const checkBuild = vi.fn(() => '불려서는 안 된다');
    const body = BODY.replace('확인할 빌드: 890e4c5 이후', '확인할 빌드: 없음');
    const result = evaluate([ticked], { body, checkBuild, liveBuild: null });

    expect(checkBuild).not.toHaveBeenCalled();
    expect(result.status).toBe('passed');
    expect(result.answers[0]).toMatchObject({ build: null });

    // 빌드가 없는 기록도 다시 읽힌다
    const redrawn = statusComment(render(result), { updatedAt: '2026-12-21T09:00:00Z' });

    expect(evaluate([redrawn], { body, liveBuild: null }).tick).toEqual({
      url: STATUS_URL,
      at: TICKED_AT,
      build: null,
    });
  });

  it('실패로 답한 뒤에 누르면 통과로 바뀐다', () => {
    const result = evaluate([
      ticked,
      answerAt('2. 실패 — 키보드가 안 닫힘', '2026-12-21T02:59:59Z'),
    ]);

    expect(result.status).toBe('passed');
  });

  it('누른 뒤에(같은 초 포함) 실패로 답하면 체크를 버리고 칸을 비운다', () => {
    for (const answeredAt of [TICKED_AT, '2026-12-21T04:00:00Z']) {
      const result = evaluate([ticked, answerAt('2. 실패 — 키보드가 안 닫힘', answeredAt)]);

      expect(result.tick, answeredAt).toBeNull();
      expect(result.failed, answeredAt).toEqual([2]);
      expect(result.missing, answeredAt).toEqual([1]);
      expect(render(result), answeredAt).toMatch(/^- \[ \] /m);
    }
  });

  it('누르기 전에 단 댓글을 누른 뒤에 실패로 고치면 체크를 버린다', () => {
    const edited = comment('1. 실패 — 문장마다 끊겨 읽힘', {
      updatedAt: '2026-12-21T04:00:00Z',
    });
    const result = evaluate([edited, ticked]);

    expect(result.tick).toBeNull();
    expect(result.failed).toEqual([1]);
  });

  it('누른 뒤에 단 메모나 세지 않은 답은 체크를 지우지 않는다', () => {
    const result = evaluate([
      ticked,
      answerAt('확인하느라 늦었네요', '2026-12-21T04:00:00Z'),
      answerAt('2. 실패', '2026-12-21T04:01:00Z'),
    ]);

    expect(result.status).toBe('passed');
    expect(result.rejected).toHaveLength(1);
  });

  it('닫힌 이슈에서 체크를 풀면 기록을 지우고 다시 연다', () => {
    const closedComment = render(evaluate([ticked]));
    const result = evaluate([statusComment(untick(closedComment))]);

    expect(result.tick).toBeNull();
    expect(result.status).toBe('incomplete');
    expect(
      decideActions(result, {
        name: 'issue_comment',
        action: 'edited',
        state: 'closed',
        labelRemoved: false,
      })
    ).toMatchObject({ reopen: true });
    expect(render(result)).not.toContain(TICKED_AT);
  });

  it('검사가 아닌 사람이나 다른 봇이 같은 모양으로 쓴 댓글의 체크는 세지 않는다', () => {
    for (const overrides of [
      { login: 'someone', userType: 'User', authorAssociation: 'NONE' },
      { login: 'someone', userType: 'User', authorAssociation: 'OWNER' },
      { login: 'other[bot]' },
    ]) {
      expect(evaluate([statusComment(tick(empty), overrides)]).status).toBe('incomplete');
    }
  });

  it('검사가 남긴 다른 댓글이 앞에 있어도 상태 댓글의 체크를 읽는다', () => {
    const note = statusComment(renderUnlabeledNote(evaluate([])), {
      url: 'https://example.test/c/note',
    });

    expect(evaluate([note, ticked]).tick).toMatchObject({ url: STATUS_URL });
  });

  it('댓글로 모두 통과했거나 본문 형식이 틀렸으면 칸을 그리지 않는다', () => {
    expect(render(evaluate([comment('빌드: cbc937c\n통과')]))).not.toMatch(/^- \[/m);
    expect(render(evaluate([ticked], { body: null }))).not.toMatch(/^- \[/m);
  });
});

describe('decideActions', () => {
  const evaluate = (comments: string[], body = BODY) =>
    evaluateIssue({
      body,
      comments: comments.map((text) => comment(text)),
      checkBuild: acceptAnyBuild,
    });
  const incomplete = evaluate([]);
  const failed = evaluate([
    '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 실패 — 키보드가 입력 줄을 가림',
  ]);
  const passed = evaluate([
    '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 통과 — 입력 줄과 버튼이 다 보임',
  ]);
  const malformed = evaluate([], BODY.replace('확인할 빌드: 890e4c5 이후\n', ''));
  const closedEvent = {
    name: 'issues',
    action: 'closed',
    state: 'closed',
    labelRemoved: false,
  } as const;

  it('답이 빠졌거나 실패가 있거나 형식이 틀린 채 닫히면 다시 연다', () => {
    for (const evaluation of [incomplete, failed, malformed]) {
      expect(decideActions(evaluation, closedEvent)).toEqual({
        reopen: true,
        close: false,
        noteUnlabeled: false,
        updateStatus: true,
      });
    }
  });

  it('열려 있는 이슈는 다시 열지 않고 상태 댓글만 갱신한다', () => {
    expect(
      decideActions(incomplete, {
        name: 'issues',
        action: 'opened',
        state: 'open',
        labelRemoved: false,
      })
    ).toEqual({ reopen: false, close: false, noteUnlabeled: false, updateStatus: true });
  });

  it('모두 통과이고 댓글 이벤트면 닫는다', () => {
    expect(
      decideActions(passed, {
        name: 'issue_comment',
        action: 'created',
        state: 'open',
        labelRemoved: false,
      })
    ).toMatchObject({ reopen: false, close: true });
  });

  it('답이 빠졌거나 실패가 있거나 형식이 틀리면 댓글 이벤트여도 닫지 않는다', () => {
    for (const evaluation of [incomplete, failed, malformed]) {
      expect(
        decideActions(evaluation, {
          name: 'issue_comment',
          action: 'created',
          state: 'open',
          labelRemoved: false,
        })
      ).toEqual({ reopen: false, close: false, noteUnlabeled: false, updateStatus: true });
    }
  });

  it('모두 통과여도 댓글 이벤트가 아니면 닫지 않는다(사용자가 다시 연 이슈를 곧바로 닫지 않는다)', () => {
    expect(
      decideActions(passed, {
        name: 'issues',
        action: 'reopened',
        state: 'open',
        labelRemoved: false,
      })
    ).toMatchObject({ reopen: false, close: false });
  });

  it('모두 통과인 채 닫혀 있으면 그대로 둔다', () => {
    expect(decideActions(passed, closedEvent)).toMatchObject({ reopen: false, close: false });
  });

  it('라벨이 떼어지면 기록 댓글만 남기고 다시 열거나 닫지 않는다', () => {
    expect(
      decideActions(incomplete, {
        name: 'issues',
        action: 'unlabeled',
        state: 'closed',
        labelRemoved: true,
      })
    ).toEqual({ reopen: false, close: false, noteUnlabeled: true, updateStatus: false });
  });
});

describe('renderStatusComment', () => {
  it('표식, 답 개수, 남은 단계, 세지 않은 답의 이유를 담는다', () => {
    const evaluation = evaluateIssue({
      body: BODY,
      comments: [
        comment('빌드: cbc937c\n1. 통과 — 시트만 닫혔고 | 피드는 그대로'),
        comment('2. 통과 — 입력 줄과 버튼이 다 보임'),
      ],
      checkBuild: acceptAnyBuild,
    });
    const text = renderStatusComment(
      evaluation,
      decideActions(evaluation, {
        name: 'issues',
        action: 'closed',
        state: 'closed',
        labelRemoved: false,
      })
    );

    expect(text.startsWith(STATUS_MARKER)).toBe(true);
    expect(text).toContain('답 1/2');
    expect(text).toContain('남은 단계: 2');
    expect(text).toContain('다시 열었습니다');
    expect(text).toContain('"빌드:" 줄이 없습니다');
    // 표 칸을 깨는 글자는 이스케이프한다
    expect(text).toContain('시트만 닫혔고 \\| 피드는 그대로');
  });

  it('본문 형식 오류면 고칠 곳을 적는다', () => {
    const evaluation = evaluateIssue({
      body: BODY.replace('확인할 빌드: 890e4c5 이후\n', ''),
      comments: [],
      checkBuild: acceptAnyBuild,
    });
    const text = renderStatusComment(
      evaluation,
      decideActions(evaluation, {
        name: 'issues',
        action: 'opened',
        state: 'open',
        labelRemoved: false,
      })
    );

    expect(text).toContain('본문 형식');
    expect(text).toContain('"확인할 빌드:" 줄이 없습니다');
  });

  it('모두 통과해 닫을 때는 닫는다고 적는다', () => {
    const evaluation = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 통과 — 입력 줄과 버튼이 다 보임'
        ),
      ],
      checkBuild: acceptAnyBuild,
    });
    const text = renderStatusComment(
      evaluation,
      decideActions(evaluation, {
        name: 'issue_comment',
        action: 'created',
        state: 'open',
        labelRemoved: false,
      })
    );

    expect(text).toContain('답 2/2');
    expect(text).toContain('모든 단계가 통과');
  });

  it('실패한 단계가 있으면 열어 둔다고 적는다', () => {
    const evaluation = evaluateIssue({
      body: BODY,
      comments: [
        comment(
          '빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로\n2. 실패 — 키보드가 입력 줄을 가림'
        ),
      ],
      checkBuild: acceptAnyBuild,
    });
    const text = renderStatusComment(
      evaluation,
      decideActions(evaluation, {
        name: 'issue_comment',
        action: 'created',
        state: 'open',
        labelRemoved: false,
      })
    );

    expect(text).toContain('답 2/2 · 통과 1 · 실패 1');
    expect(text).toContain('실패한 단계가 있어 열어 둡니다');
  });

  it('답하는 법은 통과 체크박스와 실패 한 줄을 보여 주고 빌드 값이나 본 것을 적으라고 하지 않는다', () => {
    const evaluation = evaluateIssue({ body: BODY, comments: [], checkBuild: acceptAnyBuild });
    const text = renderStatusComment(
      evaluation,
      decideActions(evaluation, {
        name: 'issues',
        action: 'opened',
        state: 'open',
        labelRemoved: false,
      })
    );

    expect(text).toMatch(/^- \[ \] \*\*모두 기대대로예요 \(통과\)\*\*$/m);
    expect(text).toContain('1. 실패 — ');
    expect(text).not.toContain('/version');
    expect(text).not.toContain('<본 것>');
  });

  it('문서 주소를 받으면 꼬리말의 문서 이름을 그 주소로 건다(폰 앱·메일에서도 열리게)', () => {
    const evaluation = evaluateIssue({ body: BODY, comments: [], checkBuild: acceptAnyBuild });
    const actions = decideActions(evaluation, {
      name: 'issues',
      action: 'opened',
      state: 'open',
      labelRemoved: false,
    });
    const docsUrl = 'https://example.test/owner/repo/blob/main/docs/MANUAL-CHECK.md';

    expect(renderStatusComment(evaluation, actions, docsUrl)).toContain(
      `[docs/MANUAL-CHECK.md](${docsUrl})`
    );
    expect(renderStatusComment(evaluation, actions)).not.toContain('](');
  });
});

describe('renderUnlabeledNote', () => {
  it('라벨이 떼어진 때의 답 개수를 적는다', () => {
    const evaluation = evaluateIssue({
      body: BODY,
      comments: [comment('빌드: cbc937c\n1. 통과 — 시트만 닫히고 피드 그대로')],
      checkBuild: acceptAnyBuild,
    });

    expect(renderUnlabeledNote(evaluation)).toContain('답 1/2');
    expect(renderUnlabeledNote(evaluation)).toContain('검사 대상에서 빠졌습니다');
  });
});

describe('manual-check.yml', () => {
  // 워크플로의 job 조건과 셸은 판정 코드의 상수를 import할 수 없어 값을 직접 적는다
  const WORKFLOW = readFileSync(
    path.resolve(__dirname, '../../../.github/workflows/manual-check.yml'),
    'utf8'
  );

  it('job 조건이 보는 라벨 이름이 판정 코드의 라벨과 같다', () => {
    expect(WORKFLOW).toContain(`labels.*.name, '${LABEL}')`);
    expect(WORKFLOW).toContain(`github.event.label.name == '${LABEL}'`);
  });

  it('상태 댓글을 찾는 표식이 판정 코드의 표식과 같다', () => {
    expect(WORKFLOW).toContain(`marker='${STATUS_MARKER}'`);
  });

  it('체크를 읽는 데 필요한 값을 판정 스크립트에 넘긴다', () => {
    expect(WORKFLOW).toContain('login: .user.login, updatedAt: .updated_at');
    expect(WORKFLOW).toContain('LIVE_BUILD: ');
  });
});
