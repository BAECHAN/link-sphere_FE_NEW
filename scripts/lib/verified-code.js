// PR CI가 검사한 코드와 배포할 코드가 같은지 정한다(scripts/verified-code.js가 쓴다).
// git·GitHub API 호출과 분리해 두어 판정만 단위 테스트로 고정한다(src/test/scripts/verified-code.test.ts).
import { createHash } from 'node:crypto';

/**
 * 달라도 같은 코드로 보는 파일. 히스토리 봇이 병합마다 main에 커밋해서, 넣으면 검사한 코드가 늘 다르게 나온다.
 * 배포 전 재검사(`pnpm check`·`pnpm test`)가 읽지 않는 파일만 둘 수 있다.
 */
export const IGNORED_PATHS = ['docs/HISTORY.md'];

/**
 * 파일 목록을 지문 하나로 줄인다. 파일의 경로·내용·실행 권한 중 하나라도 다르면 값이 달라진다.
 *
 * @param {string} tree `git ls-tree -r -z HEAD`의 출력. 항목은 `<권한> <종류> <내용 해시>\t<경로>`다
 */
export function fingerprintOf(tree) {
  const entries = tree.split('\0').filter(Boolean);

  if (entries.length === 0) {
    throw new Error('git 파일 목록이 비어 있다');
  }

  const compared = entries.filter(
    (entry) => !IGNORED_PATHS.includes(entry.slice(entry.indexOf('\t') + 1))
  );

  return createHash('sha256').update(compared.join('\0')).digest('hex');
}

/** @param {string} fingerprint */
export function artifactNameOf(fingerprint) {
  return `verified-${fingerprint}`;
}

/**
 * 믿을 수 있는 검사 기록을 찾는다. fork의 PR은 ci.yml을 고쳐 검사 없이 기록만 올릴 수 있으므로, 이 저장소의
 * 브랜치에서 돈 실행이 올린 것만 믿는다.
 *
 * @param {object[]} artifacts GitHub `GET /repos/{owner}/{repo}/actions/artifacts`의 artifacts
 * @param {string} name 찾는 기록 이름
 * @param {number} repositoryId 이 저장소의 id
 */
export function findTrustedRecord(artifacts, name, repositoryId) {
  return artifacts.find(
    (artifact) =>
      artifact.name === name &&
      artifact.expired === false &&
      artifact.workflow_run?.head_repository_id === repositoryId
  );
}
