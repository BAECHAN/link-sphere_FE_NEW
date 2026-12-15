import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 판정 규칙을 여기서 검증한다(선례: prune-assets.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { findPrBodyProblems, findUnplannedChangeProblems } from '../../../scripts/lib/pr-body.js';

const TEMPLATE = readFileSync(
  path.resolve(__dirname, '../../../.github/pull_request_template.md'),
  'utf8'
);

const FILLED = `## 요약

- 최근 검색어를 다시 고르면 입력창을 채운다

## 영향 범위

- NavbarSearch 하나

## 의도 대비 결과

원래 요청: 같은 검색어를 다시 고르면 무반응

| 의도 | 한 일 | 결과·증거 | 판정 |
| ---- | ----- | --------- | ---- |
| 입력창을 채운다 | submitQuery에서 setSearchInput | 테스트 4개 통과 | 됐음 |

## 검증

- [x] pnpm test
`;

describe('findPrBodyProblems', () => {
  it('필수 절이 모두 채워져 있으면 통과한다', () => {
    expect(findPrBodyProblems(FILLED, TEMPLATE)).toEqual([]);
  });

  it('템플릿을 그대로 둔 본문은 네 절 모두 비어 있다고 본다', () => {
    const problems = findPrBodyProblems(TEMPLATE, TEMPLATE);

    expect(problems).toHaveLength(4);
    expect(problems.every((problem) => problem.includes('템플릿 안내문 그대로'))).toBe(true);
  });

  it('빈 본문(null)은 네 절 모두 없다고 본다', () => {
    const problems = findPrBodyProblems(null, TEMPLATE);

    expect(problems).toHaveLength(4);
    expect(problems.every((problem) => problem.includes('절이 없습니다'))).toBe(true);
  });

  it('plan mode 작업의 "계획 대비 구현"도 의도 대비 결과 절로 인정한다', () => {
    const body = FILLED.replace('## 의도 대비 결과', '## 계획 대비 구현');

    expect(findPrBodyProblems(body, TEMPLATE)).toEqual([]);
  });

  it('이름 뒤에 덧붙인 제목("## 검증 (로컬)")도 그 절로 본다', () => {
    const body = FILLED.replace('## 검증', '## 검증 (로컬)');

    expect(findPrBodyProblems(body, TEMPLATE)).toEqual([]);
  });

  it('표 머리글만 있고 행이 비어 있으면 의도 대비 결과가 비었다고 본다', () => {
    const body = FILLED.replace(
      '| 입력창을 채운다 | submitQuery에서 setSearchInput | 테스트 4개 통과 | 됐음 |',
      '|      |       |           |      |'
    ).replace('원래 요청: 같은 검색어를 다시 고르면 무반응', '원래 요청:');

    expect(findPrBodyProblems(body, TEMPLATE)).toEqual([
      expect.stringContaining('"## 의도 대비 결과" 또는 "## 계획 대비 구현" 절이 비어 있거나'),
    ]);
  });

  it('HTML 주석만 있는 절은 비었다고 본다', () => {
    const body = FILLED.replace('- NavbarSearch 하나', '<!-- 나중에 채움 -->');

    expect(findPrBodyProblems(body, TEMPLATE)).toEqual([
      expect.stringContaining('"## 영향 범위" 절이 비어 있거나'),
    ]);
  });

  it('코드 블록 안의 "# " 줄은 절의 끝으로 보지 않는다', () => {
    const body = FILLED.replace('- [x] pnpm test', '```bash\n# 단위 테스트\npnpm test\n```');

    expect(findPrBodyProblems(body, TEMPLATE)).toEqual([]);
  });

  it('비슷한 이름("## 요약하면")은 그 절로 보지 않는다', () => {
    const body = FILLED.replace('## 요약', '## 요약하면');

    expect(findPrBodyProblems(body, TEMPLATE)).toEqual([
      expect.stringContaining('"## 요약" 절이 없습니다'),
    ]);
  });
});

describe('findUnplannedChangeProblems', () => {
  const HEADER = '| 계획에 없던 변경 | 판정 | 이유·승인 |\n| --- | --- | --- |';
  const planBody = (content: string) =>
    `## 계획 대비 구현\n\n| 계획 항목 | 판정 |\n| --- | --- |\n| 검사 추가 | 구현됨 |\n\n${content}\n\n## 검증\n\n- [x] pnpm test\n`;
  const rows = (...lines: string[]) => planBody([HEADER, ...lines].join('\n'));

  it('계획 대비 구현 절이 없는 본문은 보지 않는다', () => {
    expect(findUnplannedChangeProblems(FILLED)).toEqual([]);
    expect(findUnplannedChangeProblems(null)).toEqual([]);
  });

  it('필수(이유)·보강·승인됨(시각) 행은 통과한다', () => {
    const body = rows(
      '| `src/a.ts` — 빈 목록 처리 | 필수 | 새 조회가 빈 배열을 돌려줌 |',
      '| `docs/A.md` 줄 번호 | 보강 |  |',
      '| `src/b.tsx` memo | **승인됨** | 대화 12-15 14:20 |',
      '| `src/c.tsx` 문구 | 승인됨 | `대화 14:20` 질문 카드 |',
      '| `a \\| b` 유니언 타입 | 보강 | 타입만 |'
    );

    expect(findUnplannedChangeProblems(body)).toEqual([]);
  });

  it.each([
    '계획에 없던 변경: 없음',
    '**계획에 없던 변경**: 없음.',
    '- **계획에 없던 변경:** 없음',
  ])('"%s" 한 줄이면 표가 없어도 통과한다', (line) => {
    expect(findUnplannedChangeProblems(planBody(line))).toEqual([]);
  });

  it.each([
    ['아무 언급이 없는 본문', planBody('이탈 0 · 미구현 0')],
    ['불릿으로 적은 옛 형식', planBody('**계획에 없던 변경**\n\n- `src/a.ts` 정리')],
    ['없음이 아닌 한 줄', planBody('계획에 없던 변경: 없음을 확인하지 못함')],
    ['다른 절에만 있는 표', `${planBody('이탈 0')}\n## 기타\n\n${HEADER}\n| a | 보강 | |\n`],
    ['코드 블록 안의 표', planBody(`\`\`\`\n${HEADER}\n| a | 보강 | |\n\`\`\``)],
    ['주석 안의 표', planBody(`<!--\n${HEADER}\n| a | 보강 | |\n-->`)],
  ])('%s은 표가 없다고 본다', (_name, body) => {
    expect(findUnplannedChangeProblems(body)).toEqual([
      expect.stringContaining('"계획에 없던 변경" 표가 없습니다'),
    ]);
  });

  it('머리글만 있는 표는 행이 없다고 본다', () => {
    expect(findUnplannedChangeProblems(rows())).toEqual([expect.stringContaining('행이 없습니다')]);
    expect(findUnplannedChangeProblems(rows('|  |  |  |'))).toEqual([
      expect.stringContaining('행이 없습니다'),
    ]);
  });

  it('승인 없음이 남으면 그 행을 알려 준다', () => {
    expect(
      findUnplannedChangeProblems(
        rows('| `src/a.ts` 정리 | 승인 없음 | 동작이 바뀜 |', '| b | 보강 | |')
      )
    ).toEqual([expect.stringMatching(/`src\/a\.ts` 정리.*승인 없음/)]);
  });

  it('판정이 비었거나 정한 이름이 아니면 실패한다', () => {
    expect(
      findUnplannedChangeProblems(
        rows('| a |  | 이유 |', '| b | 괜찮음 | 이유 |', '| c | 필수 아님 | 이유 |')
      )
    ).toEqual([
      expect.stringMatching(/"a".*판정/),
      expect.stringMatching(/"b".*판정/),
      expect.stringMatching(/"c".*판정/),
    ]);
  });

  it('승인됨에 대화 시각이 없거나 필수에 이유가 없으면 실패한다', () => {
    expect(
      findUnplannedChangeProblems(
        rows(
          '| a | 승인됨 | 사용자 결정 |',
          '| b | 승인됨 | 14:20 |',
          '| c | 필수 |  |',
          '| d | 필수 |'
        )
      )
    ).toEqual([
      expect.stringMatching(/"a".*시각/),
      expect.stringMatching(/"b".*시각/),
      expect.stringMatching(/"c".*이유/),
      expect.stringMatching(/"d".*이유/),
    ]);
  });

  it('덧붙인 제목("## 계획 대비 구현 (FE)")과 여러 절·여러 표를 모두 본다', () => {
    const body = `${rows('| a | 보강 | |').replace('## 계획 대비 구현', '## 계획 대비 구현 (FE)')}
## 계획 대비 구현 (문서)

${HEADER}
| b | 승인 없음 | |

${HEADER}
| c | 승인 없음 | |
`;

    expect(findUnplannedChangeProblems(body)).toEqual([
      expect.stringContaining('"b"'),
      expect.stringContaining('"c"'),
    ]);
  });
});
