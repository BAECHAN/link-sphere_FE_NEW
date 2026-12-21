// 확인 이슈(라벨 manual-check)의 본문 형식과 답 댓글을 판정한다(scripts/check-manual-issue.js가 쓴다).
// 답의 내용이 사실인지는 판정하지 않는다 - 단계마다 답이 있는지, 적은 빌드가 확인할 변경을 포함하는지만 본다
// (docs/MANUAL-CHECK.md §5). 실제 실행(git·GitHub API)과 분리해 두어 판정 규칙만 단위 테스트로 고정한다
// (src/test/scripts/manual-check.test.ts).

export const LABEL = 'manual-check';
/** 검사가 갱신하는 상태 댓글을 찾는 표식. 이 표식이 든 댓글은 답으로 세지 않는다. */
export const STATUS_MARKER = '<!-- manual-check-status -->';
const STATUS_AUTHOR = 'github-actions[bot]';
/** 상태 댓글의 체크박스에 붙는 글. 누르면 모든 단계의 통과로 센다(docs/MANUAL-CHECK.md §5.8). */
const TICK_LABEL = '**모두 기대대로예요 (통과)**';

/** 실패 이유의 최소 글자 수(공백 제외). 통과에는 요구하지 않는다(docs/MANUAL-CHECK.md §5.4·§7). */
export const MIN_OBSERVATION_LENGTH = 5;

export const REQUIRED_SECTIONS = [
  { name: '무엇을 확인하나', hint: '어떤 변경을 어느 기기에서 보는지' },
  { name: '왜 사람이 봐야 하나', hint: '자동 테스트로 볼 수 없는 이유' },
  { name: '확인 항목', hint: '"확인할 빌드:" 줄과 번호 붙은 단계' },
  { name: '결과에 따라', hint: '기대와 다르면 무엇부터 볼지' },
];

const STEPS_SECTION = '확인 항목';
const VERDICTS = ['통과', '실패'];

const HEADING = /^(#{1,2}) (.+)$/;
const FENCE = /^\s*(```|~~~)/;
// 표 구분선·빈 목록처럼 글자 없이 기호만 있는 줄
const SYMBOLS_ONLY = /^[\s|:\-[\]]*$/;
const REQUIRED_BUILD = /^확인할 빌드\s*:\s*(?:(없음)|`?([0-9a-fA-F]{7,40})`?(?:\s*이후)?)\s*$/;
const STEP = /^(\d+)\.\s+(.+)$/;
const EXPECTATION = /^\s+[-*]\s*기대\s*:\s*(.*)$/;
const BUILD_LINE = /^\s*빌드\s*:\s*`?([0-9a-fA-F]{7,40})`?\s*$/;
// "빌드:" 없이 값만 적은 줄(#725에 실제로 달린 답)
const BARE_BUILD_LINE = /^\s*`?([0-9a-fA-F]{7,40})`?\s*$/;
const NUMBERED_LINE = /^\s*(\d+)\s*[.)]\s*(.*)$/;
// 폰 자판에서는 긴 줄표를 치기 어려워 하이픈·콜론도 받고, 구분 기호가 없어도 받는다
const VERDICT_AND_OBSERVATION = new RegExp(`^(${VERDICTS.join('|')})\\s*[—–\\-:]*\\s*(.*)$`);
// 번호 없이 적은 판정. 문장("통과했어요", "통과 기준이 뭐지?")과 섞이지 않게 판정 뒤가 줄 끝이거나 구분 기호일 때만 읽는다.
// 통과 앞의 "모두"·"전부"는 뜻이 같아 받는다(#787에 실제로 달린 답)
const UNNUMBERED_VERDICT = new RegExp(
  `^(?:(?:모두|전부)\\s*(?=통과))?(${VERDICTS.join('|')})(?:\\s*[—–\\-:]+\\s*(.*))?$`
);
// 안내 틀을 값 없이 붙인 답(#698): 꺾쇠 안 한글(`<본 것>`), 앞뒤가 띄어진 말줄임표(`지도 … 화면`), 콜론 바로 뒤
// 말줄임표(`제목 칸: …`). 글자에 붙은 말줄임표(`중…`, `naver.me/…`)·영문 꺾쇠(`<title>`)·괄호는 실제 관찰일 수 있어 통과한다
const PLACEHOLDER = /<[^>]*[가-힣][^>]*>|(?:^|\s)(?:…|\.{3})(?=\s|$)|:\s*(?:…|\.{3})(?=[\s/,|]|$)/;
const TICKED_BOX = /^- \[[xX]\] \*\*모두 기대대로예요/m;
// 누른 시각과 그때의 운영 빌드. 빌드를 요구하지 않는 이슈는 빌드 자리가 "-"다
const TICK_RECORD = /^<!-- manual-check-tick (\S+) ([0-9a-f]{40}|-) -->\s*$/m;

function stripComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, '');
}

/** `## 제목`별로 내용 줄을 모은다. 코드 블록 안의 `#` 줄은 제목으로 보지 않고, `# ` 제목도 절의 끝으로 본다. */
function collectSections(body) {
  const sections = [];
  let current = null;
  let inFence = false;

  for (const line of stripComments(body).split(/\r?\n/)) {
    if (FENCE.test(line)) {
      inFence = !inFence;
    }

    const heading = inFence ? null : HEADING.exec(line);

    if (heading) {
      current = heading[1] === '##' ? { title: heading[2].trim(), lines: [] } : null;

      if (current) {
        sections.push(current);
      }

      continue;
    }

    current?.lines.push(line);
  }

  return sections;
}

/** "## 확인 항목 (Android)"처럼 이름 뒤에 덧붙인 제목도 그 절로 본다 */
function matchesName(title, name) {
  return title === name || title.startsWith(`${name} `) || title.startsWith(`${name}(`);
}

function hasContent(lines) {
  return lines.some((line) => !SYMBOLS_ONLY.test(line));
}

/**
 * "확인 항목" 절에서 확인할 빌드와 단계를 뽑는다.
 *
 * @param {string[]} lines
 */
function parseStepsSection(lines) {
  const steps = [];
  let requiredBuild = null;
  let hasBuildLine = false;
  let inFence = false;

  for (const line of lines) {
    if (FENCE.test(line)) {
      inFence = !inFence;
      continue;
    }

    if (inFence) {
      continue;
    }

    const build = REQUIRED_BUILD.exec(line.trim());

    if (build) {
      hasBuildLine = true;
      requiredBuild = build[1] ? null : build[2].toLowerCase();
      continue;
    }

    const step = STEP.exec(line);

    if (step) {
      steps.push({
        number: Number(step[1]),
        action: step[2].trim(),
        expectation: '',
      });
      continue;
    }

    const last = steps.at(-1);

    if (!last) {
      continue;
    }

    const expectation = EXPECTATION.exec(line);

    if (expectation) {
      last.expectation = expectation[1].trim();
    }
  }

  return { steps, requiredBuild, hasBuildLine };
}

function findStepProblems({ steps, hasBuildLine }) {
  const problems = [];

  if (!hasBuildLine) {
    problems.push(
      '"확인할 빌드:" 줄이 없습니다 — "확인할 빌드: <커밋 7자리 이상> 이후" 또는 "확인할 빌드: 없음"'
    );
  }

  if (steps.length === 0) {
    problems.push('번호 붙은 단계가 없습니다 — "1. <하는 일>"로 시작하는 줄을 둡니다');

    return problems;
  }

  if (steps.some((step, index) => step.number !== index + 1)) {
    problems.push(
      `단계 번호는 1부터 차례로 붙입니다 — 지금은 ${steps.map((step) => step.number).join(', ')}`
    );
  }

  for (const step of steps) {
    if (!step.expectation) {
      problems.push(
        `${step.number}번 단계에 "기대:"가 없습니다 — 단계 아래에 "   - 기대: <기대하는 모습>"`
      );
    }
  }

  return problems;
}

/**
 * 확인 이슈 본문을 읽어 형식 오류, 확인할 빌드, 단계를 돌려준다. problems가 빈 배열이면 형식이 맞다.
 * requiredBuild가 null이면 빌드를 요구하지 않는 이슈다("확인할 빌드: 없음").
 *
 * @param {string | null | undefined} body
 */
export function parseIssueBody(body) {
  const sections = collectSections(body ?? '');
  const problems = [];
  let parsed = { steps: [], requiredBuild: null, hasBuildLine: false };

  for (const { name, hint } of REQUIRED_SECTIONS) {
    const matched = sections.filter(({ title }) => matchesName(title, name));

    if (matched.length === 0) {
      problems.push(`"## ${name}" 절이 없습니다 — ${hint}`);
      continue;
    }

    const lines = matched.flatMap((section) => section.lines);

    if (!hasContent(lines)) {
      problems.push(`"## ${name}" 절이 비어 있습니다 — ${hint}`);
      continue;
    }

    if (name === STEPS_SECTION) {
      parsed = parseStepsSection(lines);
      problems.push(...findStepProblems(parsed));
    }
  }

  return { problems, requiredBuild: parsed.requiredBuild, steps: parsed.steps };
}

function isAnswerCandidate(comment) {
  return (
    comment.authorAssociation === 'OWNER' &&
    comment.userType !== 'Bot' &&
    typeof comment.body === 'string' &&
    !comment.body.includes(STATUS_MARKER)
  );
}

/**
 * 상태 댓글의 체크박스가 눌려 있으면 누른 시각과 그때의 빌드를, 아니면 null을 돌려준다.
 *
 * 상태 댓글은 실행마다 전체를 다시 그리므로 처음 읽은 시각과 빌드를 숨은 주석으로 적어 두고 다음부터는 그것을 읽는다.
 * 주석이 없으면 방금 누른 것이라 댓글의 마지막 수정 시각이 누른 시각이다. 누가 눌렀는지는 보지 않는다 - 남의 댓글을 고칠 수
 * 있는 계정이 저장소 주인뿐이다(docs/MANUAL-CHECK.md §11).
 */
function readStatusTick(comments) {
  const status = comments.find(
    ({ login, body }) => login === STATUS_AUTHOR && body?.startsWith(STATUS_MARKER)
  );

  if (!status || !TICKED_BOX.test(status.body)) {
    return null;
  }

  const record = TICK_RECORD.exec(status.body);

  return {
    url: status.url,
    at: record ? record[1] : status.updatedAt,
    build: record && record[2] !== '-' ? record[2] : null,
  };
}

/**
 * 댓글 하나에서 빌드 줄과 번호 붙은 줄을 뽑는다. 번호 줄 다음 줄은 빈 줄·번호 줄·빌드 줄이 나올 때까지 그 단계의 본 것에
 * 공백 한 칸으로 이어 붙인다 - 폰에서 여러 줄 값을 붙여 넣으면 본 것이 첫 줄에서 끊겼다(#698).
 *
 * unnumbered는 번호 없이 적은 판정이다("통과" 한마디). 번호 줄에 이어지는 줄에서는 읽지 않는다 - 그 단계의 설명일 수 있다.
 * 둘 이상이면 실패가 통과를 덮는다 - 실패를 적은 댓글이 이슈를 닫지 않게 한다. 같은 이유로 번호 줄이 아닌 줄에 "실패"라는
 * 낱말이 있는지도 알려 준다("2번 실패"처럼 번호로 읽히지 않는 실패).
 */
function readAnswerComment(text) {
  let build = null;
  const lines = [];
  let unnumbered = null;
  let mentionsFailure = false;
  let continued = null;

  for (const line of text.split(/\r?\n/)) {
    // 빌드를 이미 읽었으면 값 모양 줄은 본 것에 붙여 넣은 글자로 본다
    const buildLine = BUILD_LINE.exec(line) ?? (build ? null : BARE_BUILD_LINE.exec(line));

    if (buildLine) {
      build = build ?? buildLine[1].toLowerCase();
      continued = null;
      continue;
    }

    const numbered = NUMBERED_LINE.exec(line);

    if (numbered) {
      const verdict = VERDICT_AND_OBSERVATION.exec(numbered[2].trim());

      continued = {
        number: Number(numbered[1]),
        verdict: verdict ? verdict[1] : null,
        observation: verdict ? verdict[2].trim() : '',
      };
      lines.push(continued);
      continue;
    }

    // 빈 줄 뒤의 글은 답이 아니라 메모로 본다
    if (!line.trim()) {
      continued = null;
      continue;
    }

    mentionsFailure ||= line.includes('실패');

    const verdict =
      !continued || continued === unnumbered ? UNNUMBERED_VERDICT.exec(line.trim()) : null;

    if (verdict) {
      if (unnumbered?.verdict !== '실패') {
        unnumbered = { verdict: verdict[1], observation: (verdict[2] ?? '').trim() };
      }

      continued = unnumbered;
      continue;
    }

    if (continued) {
      continued.observation = [continued.observation, line.trim()].filter(Boolean).join(' ');
    }
  }

  return { build, lines, unnumbered, mentionsFailure };
}

/** 판정 옆에 적은 글의 문제. 없으면 null - 통과는 아무것도 적지 않아도 된다 */
function findObservationProblem({ verdict, observation }) {
  // 자리표시는 짧은 경우가 많아(`<본 것>`) 길이보다 먼저 본다 - 이유가 더 정확하다
  const placeholder = PLACEHOLDER.exec(observation);

  if (placeholder) {
    return `자리표시(\`${placeholder[0].trim()}\`)가 남아 있습니다. 실제로 본 값으로 바꿔 주세요`;
  }

  if (verdict === '실패' && observation.replace(/\s/g, '').length < MIN_OBSERVATION_LENGTH) {
    return `무엇이 달랐는지 ${MIN_OBSERVATION_LENGTH}자 이상 적어 주세요`;
  }

  return null;
}

const MIXED_VERDICT_REASON =
  '"통과"와 함께 실패가 적혀 있어 통과로 세지 않았습니다 — 실패한 단계는 "2. 실패 — 무엇이 달랐는지"처럼 번호와 점으로 시작해 주세요';

/**
 * 답 댓글들을 앞에서부터 세어 단계 번호별 답과 세지 않은 답을 돌려준다.
 *
 * 빌드 줄이 없으면 통과는 세지 않고 실패만 센다. 빌드 줄은 옛 화면을 보고 통과시키는 것을 막으려고 둔 것이고, 실패는
 * 이슈를 닫지 않는다.
 */
function countComments(comments, { requiredBuild, stepNumbers, checkBuild }) {
  const counted = new Map();
  const rejected = [];

  for (const comment of comments) {
    const { build, lines, unnumbered, mentionsFailure } = readAnswerComment(comment.body);

    // 빌드 줄도 판정 줄도 없는 댓글은 답하려던 것이 아니다(메모·질문)
    if (!build && !unnumbered && !lines.some((line) => line.verdict)) {
      continue;
    }

    if (lines.length === 0 && !unnumbered) {
      rejected.push({
        url: comment.url,
        reason: '판정을 읽지 못했습니다 — 모두 기대대로면 "통과"만 한 줄로 적어 주세요',
      });
      continue;
    }

    const mixesPassAndFailure = unnumbered?.verdict === '통과' && mentionsFailure;
    const isCountable = ({ verdict }) => !requiredBuild || Boolean(build) || verdict !== '통과';

    if ([...lines, ...(unnumbered ? [unnumbered] : [])].some((answer) => !isCountable(answer))) {
      rejected.push({
        url: comment.url,
        reason: mixesPassAndFailure
          ? MIXED_VERDICT_REASON
          : '통과인데 "빌드:" 줄이 없습니다 — 모두 기대대로면 이 댓글 위쪽의 체크박스를 눌러 주세요(빌드가 자동으로 채워집니다)',
      });
    }

    const buildProblem = requiredBuild && build ? checkBuild(build, requiredBuild) : null;

    if (buildProblem) {
      rejected.push({ url: comment.url, reason: `빌드 ${build}: ${buildProblem}` });
      continue;
    }

    const count = (number, { verdict, observation }) => {
      counted.set(number, {
        number,
        verdict,
        observation,
        build: requiredBuild ? build : null,
        url: comment.url,
      });
    };

    if (unnumbered && isCountable(unnumbered)) {
      const problem = findObservationProblem(unnumbered);

      if (problem) {
        rejected.push({ url: comment.url, reason: `번호 없는 ${unnumbered.verdict}: ${problem}` });
      } else if (mixesPassAndFailure) {
        rejected.push({ url: comment.url, reason: MIXED_VERDICT_REASON });
      } else if (lines.every((line) => stepNumbers.includes(line.number))) {
        // 번호를 잘못 적은 줄이 있으면 채우지 않는다 - 버려진 실패를 빼고 모두 통과로 닫히지 않게 한다
        stepNumbers
          .filter((number) => !lines.some((line) => line.number === number))
          .forEach((number) => count(number, unnumbered));
      }
    }

    for (const line of lines.filter(isCountable)) {
      if (!stepNumbers.includes(line.number)) {
        rejected.push({
          url: comment.url,
          reason: `${line.number}번: 본문에 없는 단계 번호입니다`,
        });
        continue;
      }

      if (!line.verdict) {
        rejected.push({
          url: comment.url,
          reason: `${line.number}번: 판정은 "통과"나 "실패"로 적어 주세요`,
        });
        continue;
      }

      const problem = findObservationProblem(line);

      if (problem) {
        rejected.push({ url: comment.url, reason: `${line.number}번: ${problem}` });
        continue;
      }

      count(line.number, line);
    }
  }

  return { counted, rejected };
}

/** 체크박스로 답한 통과의 문제. 없으면 null */
function findTickProblem(build, requiredBuild, checkBuild) {
  if (!requiredBuild) {
    return null;
  }

  if (!build) {
    return '체크: 운영에 배포된 버전을 읽지 못했습니다 — 잠시 뒤 다시 눌러 주세요';
  }

  // checkBuild의 이유는 탭을 새로고침하라는 안내라 쓰지 않는다. 운영 버전이 거절되는 것은 아직 배포되지 않은 때다
  return checkBuild(build, requiredBuild)
    ? `체크: 운영에 배포된 빌드 ${shortBuild(build)}에 확인할 변경(${requiredBuild})이 아직 없습니다 — 배포가 끝난 뒤 다시 눌러 주세요`
    : null;
}

function shortBuild(build) {
  return build.slice(0, 7);
}

/**
 * 이슈 본문과 댓글로 지금 상태를 판정한다.
 *
 * - 답으로 세는 것은 저장소 주인(OWNER)이 쓴 댓글과 상태 댓글의 체크박스뿐이다(공개 저장소라 누구나 댓글을 달 수 있다).
 * - 체크박스는 모든 단계의 통과다. 누른 뒤에 실패로 답하면 그 체크는 버린다 - 칸이 비어야 고친 뒤 다시 누를 수 있다.
 * - liveBuild는 지금 운영에 배포된 커밋(40자리)이다. 읽지 못했으면 null.
 * - 번호 없는 판정은 그 댓글에서 번호로 적지 않은 단계 모두의 답이다.
 * - 같은 단계에 답이 여럿이면 가장 늦은 답을 센다. 세지 않는 답은 앞선 답을 덮지 않는다.
 * - checkBuild(적은 빌드, 확인할 빌드)는 문제가 없으면 null, 있으면 이유 문장을 돌려준다.
 * - checkRequiredBuild(확인할 빌드)도 같다. 확인할 빌드가 틀리면 어떤 답도 셀 수 없으므로, 답이 오기를 기다리지 않고
 *   본문 형식 오류로 알린다.
 *
 * @param {{ body: string | null | undefined, comments: { body: string | null, url: string, authorAssociation: string, userType: string, login?: string, updatedAt?: string }[], checkBuild: (typed: string, required: string) => string | null, checkRequiredBuild?: (required: string) => string | null, liveBuild?: string | null }} input
 */
export function evaluateIssue({
  body,
  comments,
  checkBuild,
  checkRequiredBuild,
  liveBuild = null,
}) {
  const parsed = parseIssueBody(body);
  const { requiredBuild, steps } = parsed;
  const requiredBuildProblem =
    requiredBuild && checkRequiredBuild ? checkRequiredBuild(requiredBuild) : null;
  const bodyProblems = requiredBuildProblem
    ? [...parsed.problems, requiredBuildProblem]
    : parsed.problems;
  const stepNumbers = steps.map((step) => step.number);

  if (bodyProblems.length > 0) {
    return {
      status: 'malformed',
      bodyProblems,
      steps,
      requiredBuild,
      answers: steps.map(() => null),
      rejected: [],
      missing: stepNumbers,
      failed: [],
      tick: null,
      liveBuild,
    };
  }

  const context = { requiredBuild, stepNumbers, checkBuild };
  const answerComments = comments.filter(isAnswerCandidate);
  const ticked = readStatusTick(comments);
  // 처음 단 시각이 아니라 마지막으로 고친 시각을 본다 - 누른 뒤에 실패로 고친 댓글이 묻히지 않게 한다. 같은 초여도 댓글이
  // 늦은 것으로 본다
  const isAfterTick = ({ updatedAt }) => Boolean(ticked) && updatedAt >= ticked.at;
  const before = countComments(
    answerComments.filter((comment) => !isAfterTick(comment)),
    context
  );
  const after = countComments(answerComments.filter(isAfterTick), context);
  const rejected = [...before.rejected, ...after.rejected];
  const counted = before.counted;
  let tick = null;

  if (ticked) {
    const build = requiredBuild ? (ticked.build ?? liveBuild) : null;
    const problem = findTickProblem(build, requiredBuild, checkBuild);
    const failedAfter = [...after.counted.values()].some(({ verdict }) => verdict === '실패');

    if (problem) {
      rejected.push({ url: ticked.url, reason: problem });
    } else if (!failedAfter) {
      tick = { ...ticked, build };
      stepNumbers.forEach((number) =>
        counted.set(number, {
          number,
          verdict: '통과',
          observation: '',
          build: build && shortBuild(build),
          url: ticked.url,
        })
      );
    }
  }

  after.counted.forEach((answer, number) => counted.set(number, answer));

  const answers = stepNumbers.map((number) => counted.get(number) ?? null);
  const missing = stepNumbers.filter((number) => !counted.has(number));
  const failed = stepNumbers.filter((number) => counted.get(number)?.verdict === '실패');
  let status = 'passed';

  if (missing.length > 0) {
    status = 'incomplete';
  } else if (failed.length > 0) {
    status = 'failed';
  }

  return {
    status,
    bodyProblems,
    steps,
    requiredBuild,
    answers,
    rejected,
    missing,
    failed,
    tick,
    liveBuild,
  };
}

/**
 * 판정과 이벤트로 워크플로가 할 일을 정한다.
 *
 * - 모두 통과가 아닌 채 닫혀 있으면 다시 연다(닫은 사유는 보지 않는다).
 * - 모두 통과면 닫되 댓글 이벤트에서만 닫는다 - 사용자가 다시 확인하려고 연 이슈를 곧바로 닫지 않는다.
 * - 라벨이 떼어졌으면 그 사실만 댓글로 남긴다.
 *
 * @param {{ status: string }} evaluation
 * @param {{ name: string, action: string, state: string, labelRemoved: boolean }} event
 */
export function decideActions(evaluation, event) {
  if (event.labelRemoved) {
    return { reopen: false, close: false, noteUnlabeled: true, updateStatus: false };
  }

  const passed = evaluation.status === 'passed';

  return {
    reopen: !passed && event.state === 'closed',
    close: passed && event.state === 'open' && event.name === 'issue_comment',
    noteUnlabeled: false,
    updateStatus: true,
  };
}

function countAnswers(evaluation) {
  const answered = evaluation.answers.filter(Boolean);

  return {
    answered: answered.length,
    total: evaluation.steps.length,
    passed: answered.filter((answer) => answer.verdict === '통과').length,
    failed: answered.filter((answer) => answer.verdict === '실패').length,
  };
}

/** 표 칸을 깨는 글자를 이스케이프한다 */
function tableCell(text) {
  return text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

const REOPEN_REASON = {
  malformed: '본문 형식이 맞지 않은 채',
  incomplete: '답이 빠진 단계가 있는 채',
  failed: '실패한 단계가 있는 채',
};

function headline(evaluation, actions) {
  if (actions.reopen) {
    return `${REOPEN_REASON[evaluation.status]} 닫혀 **다시 열었습니다.** 모든 단계가 통과로 답해지면 검사가 닫습니다.`;
  }

  if (actions.close) {
    return '**모든 단계가 통과**로 답해져 이슈를 닫습니다.';
  }

  if (evaluation.status === 'passed') {
    return '**모든 단계가 통과**로 답해져 있습니다.';
  }

  if (evaluation.status === 'failed') {
    return '**실패한 단계가 있어 열어 둡니다.** 고친 것이 배포된 뒤 모두 기대대로면 체크박스를 눌러 주세요.';
  }

  return null;
}

const DOCS_PATH = 'docs/MANUAL-CHECK.md';

/** 상태 댓글 맨 위의 답하는 자리. 칸 하나가 모든 단계의 통과다 */
function answerBox({ status, tick, requiredBuild, liveBuild }) {
  if (tick) {
    return [
      `- [x] ${TICK_LABEL}`,
      '',
      `<!-- manual-check-tick ${tick.at} ${tick.build ?? '-'} -->`,
      '잘못 눌렀나요? 체크를 풀면 다시 열립니다.',
      '',
    ];
  }

  // 댓글로 이미 모두 통과했으면 누를 것이 없다
  if (status === 'passed') {
    return [];
  }

  const lines = [`- [ ] ${TICK_LABEL}`, ''];

  if (requiredBuild) {
    lines.push(
      liveBuild
        ? `빌드: \`${shortBuild(liveBuild)}\` (지금 운영에 배포된 버전. 누르는 순간의 값으로 다시 채웁니다)`
        : '빌드: 누르는 순간 운영에 배포된 버전으로 자동으로 채웁니다'
    );
  }

  lines.push(
    `다른 점이 있으면 댓글로 적어 주세요(${MIN_OBSERVATION_LENGTH}자 이상): \`1. 실패 — 무엇이 달랐는지\``,
    ''
  );

  return lines;
}

/** 상태 댓글 꼬리말. 문서 주소는 절대 주소로 받는다 - 댓글 안의 상대 링크는 폰 앱·메일 알림에서 열리지 않는다 */
function footer(docsUrl) {
  const docs = docsUrl ? `[${DOCS_PATH}](${docsUrl})` : DOCS_PATH;

  return ['---', `이 댓글은 검사가 갱신합니다(${docs}).`];
}

/**
 * 검사가 하나만 두고 갱신하는 상태 댓글 본문.
 *
 * @param {ReturnType<typeof evaluateIssue>} evaluation
 * @param {ReturnType<typeof decideActions>} actions
 * @param {string} [docsUrl] docs/MANUAL-CHECK.md의 절대 주소. 없으면 문서 경로만 글자로 적는다
 */
export function renderStatusComment(evaluation, actions, docsUrl) {
  const lines = [STATUS_MARKER, '## 확인 이슈 상태', ''];
  const head = headline(evaluation, actions);

  if (head) {
    lines.push(head, '');
  }

  if (evaluation.status === 'malformed') {
    lines.push(
      '**본문 형식을 고쳐야 검사할 수 있습니다.**',
      '',
      ...evaluation.bodyProblems.map((problem) => `- ${problem}`),
      ''
    );
  } else {
    const count = countAnswers(evaluation);
    const remaining =
      evaluation.missing.length > 0 ? ` — 남은 단계: ${evaluation.missing.join(', ')}` : '';

    lines.push(
      ...answerBox(evaluation),
      `**답 ${count.answered}/${count.total} · 통과 ${count.passed} · 실패 ${count.failed}**${remaining}`,
      '',
      '| 단계 | 판정 | 본 것 | 빌드 | 답 |',
      '| --- | --- | --- | --- | --- |',
      ...evaluation.steps.map((step, index) => {
        const answer = evaluation.answers[index];

        if (!answer) {
          return `| ${step.number} | — | | | |`;
        }

        const build = answer.build ? `\`${answer.build}\`` : '—';

        const link = answer.url === evaluation.tick?.url ? '체크' : `[댓글](${answer.url})`;

        return `| ${step.number} | ${answer.verdict} | ${tableCell(answer.observation)} | ${build} | ${link} |`;
      }),
      ''
    );
  }

  if (evaluation.rejected.length > 0) {
    lines.push(
      '세지 않은 답',
      '',
      ...evaluation.rejected.map(({ url, reason }) => `- [댓글](${url}) — ${reason}`),
      ''
    );
  }

  lines.push(...footer(docsUrl));

  return lines.join('\n');
}

/**
 * 라벨이 떼어져 검사 대상에서 빠질 때 한 번 남기는 댓글.
 *
 * @param {ReturnType<typeof evaluateIssue>} evaluation
 */
export function renderUnlabeledNote(evaluation) {
  const count = countAnswers(evaluation);

  return `\`${LABEL}\` 라벨이 떼어져 **검사 대상에서 빠졌습니다**(답 ${count.answered}/${count.total}인 채). 다시 검사하려면 라벨을 다시 붙입니다.`;
}
