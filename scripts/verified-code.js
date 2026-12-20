// `node scripts/verified-code.js --record` · `node scripts/verified-code.js --check`
//
// PR에서 통과한 코드와 똑같은 코드를 배포할 때 재검사를 건너뛰게 한다(docs/DEPLOY.md "배포 전 재검사").
//   --record  ci.yml check job의 맨 끝. 검사한 코드의 지문을 이름으로 하는 기록(아티팩트)을 남길 준비를 한다
//   --check   deploy.yml verify job의 맨 앞. 같은 지문의 기록이 있으면 verified=true를 출력한다
//
// --check는 확인하지 못하면 늘 false다. 그러면 배포가 전처럼 전부 다시 검사한다.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { artifactNameOf, findTrustedRecord, fingerprintOf } from './lib/verified-code.js';

const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_REPOSITORY_ID, GITHUB_SERVER_URL, GH_TOKEN } =
  process.env;

/** GitHub Actions가 준 파일에 한 줄을 더한다. 로컬에서는 화면에만 보인다 */
function append(file, line) {
  console.log(line);

  if (file) {
    fs.appendFileSync(file, `${line}\n`);
  }
}

// 작업 폴더가 아니라 커밋된 파일을 읽는다 - 검사 중에 생긴 파일이 섞이지 않는다
function readTree() {
  return execFileSync('git', ['ls-tree', '-r', '-z', 'HEAD'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
}

async function findRecord(name) {
  const response = await fetch(
    `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/actions/artifacts?name=${name}&per_page=100`,
    { headers: { Authorization: `Bearer ${GH_TOKEN}`, Accept: 'application/vnd.github+json' } }
  );

  if (!response.ok) {
    throw new Error(`기록 조회 실패: HTTP ${response.status}`);
  }

  const { artifacts } = await response.json();

  return findTrustedRecord(artifacts, name, Number(GITHUB_REPOSITORY_ID));
}

async function check(name) {
  try {
    const record = await findRecord(name);

    if (!record) {
      return { verified: false, reason: '같은 코드를 검사한 기록이 없어 전부 다시 검사한다.' };
    }

    const url = `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${record.workflow_run.id}`;

    return { verified: true, reason: `같은 코드를 이미 검사했다: ${url}` };
  } catch (error) {
    return { verified: false, reason: `확인하지 못해 전부 다시 검사한다(${error.message}).` };
  }
}

const mode = process.argv[2];

if (mode !== '--record' && mode !== '--check') {
  console.error('사용법: node scripts/verified-code.js --record | --check');
  process.exit(1);
}

const tree = readTree();
const name = artifactNameOf(fingerprintOf(tree));

if (mode === '--record') {
  const file = `${process.env.RUNNER_TEMP}/verified-code.txt`;

  // 나중에 지문이 왜 달랐는지 두 기록을 비교해 볼 수 있게 파일 목록을 담는다
  fs.writeFileSync(file, tree.replaceAll('\0', '\n'));
  append(process.env.GITHUB_OUTPUT, `name=${name}`);
  append(process.env.GITHUB_OUTPUT, `file=${file}`);
} else {
  const { verified, reason } = await check(name);

  append(process.env.GITHUB_OUTPUT, `verified=${verified}`);
  append(process.env.GITHUB_STEP_SUMMARY, reason);
}
