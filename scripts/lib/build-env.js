// 운영 배포에 꼭 필요한 환경 변수가 무엇이고 무엇이 비었는지 정한다(scripts/check-build-env.js가 쓴다).
// 파일 읽기와 분리해 두어 판정만 단위 테스트로 고정한다(src/test/scripts/build-env.test.ts).

/**
 * src/vite-env.d.ts의 ImportMetaEnv에서 필수 이름을 읽는다. `?`가 붙은 이름은 없어도 되는 값이라 뺀다.
 * 하나도 못 찾으면 던진다 - 선언의 모양이 바뀌어 못 읽은 것인데 빈 목록으로 두면 검사가 조용히 통과한다.
 *
 * @param {string} source src/vite-env.d.ts의 내용
 */
export function readRequiredNames(source) {
  const body = /interface ImportMetaEnv \{([^}]*)\}/.exec(source)?.[1] ?? '';
  const names = [...body.matchAll(/^\s*(?:readonly\s+)?(VITE_[A-Z0-9_]+):/gm)].map(
    (match) => match[1]
  );

  if (names.length === 0) {
    throw new Error('ImportMetaEnv에서 필수 환경 변수를 하나도 찾지 못했다');
  }

  return names;
}

/**
 * 값이 없거나 비어 있는 이름을 돌려준다. GitHub은 등록되지 않은 Secret을 빈 글자로 넘긴다.
 *
 * @param {string[]} names 확인할 이름
 * @param {Record<string, string | undefined>} env 환경 변수
 */
export function findEmptyNames(names, env) {
  return names.filter((name) => !env[name]?.trim());
}
