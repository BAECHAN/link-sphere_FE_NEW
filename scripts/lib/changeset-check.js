// 공용 UI 패키지(packages/ui)를 고친 PR에 changeset이 있는지 판정한다(scripts/check-changeset.js가 쓴다). changeset은 무엇이
// 바뀌었고 버전을 얼마나 올릴지 적는 파일이고, 쓰는 법은 .claude/skills/changelog-release/SKILL.md "공용 UI 패키지 이력"에 있다.
// 판정만 떼어 단위 테스트로 고정한다(src/test/scripts/changeset-check.test.ts).

const PACKAGE_NAME = '@baechan/ui';
const DEPENDABOT = 'dependabot[bot]';

// 1.0.0은 로드맵 4단계가 끝날 때 올린다. 그때 이 판정을 쓰는 두 곳을 지운다
const isPreRelease = (version) => version.startsWith('0.');

/** 이력에 그 버전의 제목(`## 0.1.0`)이 있는가 */
function hasRelease(changelog, version) {
  return changelog.split('\n').some((line) => line.trim() === `## ${version}`);
}

/** 버전 PR은 쌓인 changeset을 이력으로 합치며 지우므로 changeset이 없는 것이 맞다. 대신 올라간 버전을 본다 */
function checkVersionBump(baseVersion, version, changelog) {
  if (isPreRelease(baseVersion) && !isPreRelease(version)) {
    return [
      `버전이 ${baseVersion}에서 ${version}으로 올랐습니다. 0.x 동안에는 major를 쓰지 않습니다.`,
    ];
  }

  if (!hasRelease(changelog, version)) {
    return [
      `버전이 ${baseVersion}에서 ${version}으로 바뀌었는데 packages/ui/CHANGELOG.md에 그 버전이 없습니다. 버전은 손으로 고치지 않고 pnpm changeset version으로 올립니다.`,
    ];
  }

  return [];
}

/** changeset 하나의 문제. 빈 changeset(releases가 빈 것)은 통과한다 */
function checkEntry({ id, releases }, version) {
  if (releases.length > 0 && !releases.some(({ name }) => name === PACKAGE_NAME)) {
    return [`.changeset/${id}.md: '${PACKAGE_NAME}'가 없어 패키지 이력에 남지 않습니다.`];
  }

  if (isPreRelease(version) && releases.some(({ type }) => type === 'major')) {
    return [
      `.changeset/${id}.md: 0.x 동안에는 major를 쓰지 않습니다. 쓰는 쪽 코드를 깨는 변경과 새 부품은 minor로 적습니다.`,
    ];
  }

  return [];
}

/**
 * 문제를 문장으로 돌려준다. 없으면 빈 배열이다.
 * 패키지를 고쳤는지는 `changeset status`가 판정한다(.changeset/config.json의 changedFilePatterns) - 여기서는 그 결과와 예외만 본다.
 */
export function checkChangeset({ author, baseVersion, version, changelog, plan }) {
  if (version !== baseVersion) {
    return checkVersionBump(baseVersion, version, changelog);
  }

  if (plan !== null) {
    return plan.changesets.flatMap((changeset) => checkEntry(changeset, version));
  }

  // Dependabot은 changeset을 쓰지 못한다. 패키지의 실행 의존성이 올랐으면 사람이 더한다(docs/DEPLOY.md)
  if (author === DEPENDABOT) {
    return [];
  }

  return [
    '공용 UI 패키지(packages/ui)를 고쳤는데 changeset이 없거나 읽지 못했습니다(위 출력). pnpm changeset add로 더하고, 패키지를 쓰는 사람에게 닿지 않는 변경이면 pnpm changeset add --empty로 빈 파일을 둡니다.',
  ];
}
