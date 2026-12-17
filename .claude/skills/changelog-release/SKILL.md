---
name: changelog-release
description: Link-Sphere FE `CHANGELOG.md` 작성 포맷(Keep a Changelog 기반)과 릴리즈 절차, 공용 UI 패키지(packages/ui)의 changeset 쓰는 법. feat/fix/perf 커밋 시 Unreleased 항목을 추가하거나 버전을 확정할 때, 공용 UI 패키지를 고칠 때 사용.
when_to_use: feat/fix/perf/동작이 바뀌는 refactor 커밋을 만들 때, CHANGELOG.md의 Unreleased 섹션에 항목을 추가할 때, 버전을 릴리즈할 때, packages/ui를 고쳐 changeset을 쓰거나 패키지 버전을 올릴 때.
paths: CHANGELOG.md, .changeset/**
---

2026-09-09, `.claude/CLAUDE.md`가 984줄로 길어져 [공식 권장 목표치(~200줄)](https://code.claude.com/docs/en/memory)를
크게 넘긴 것을
계기로 CLAUDE.md 본문에서 이 절을 옮겼다 — 매 세션 로드할 필요 없이 CHANGELOG 작성·릴리즈
시점에만 불러오면 된다.

## 릴리즈노트 (CHANGELOG) 관리

레포 루트 `CHANGELOG.md`로 변경 이력을 관리한다. 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/) + [SemVer](https://semver.org/lang/ko/), **한글 작성**.

**규칙**

- `feat` / `fix` / `perf` / 동작이 바뀌는 `refactor` 커밋 시 → **`CHANGELOG.md`의 `[Unreleased]` 섹션에 항목 추가**를 같은 커밋에 포함한다.
- 섹션: `Added` / `Changed` / `Fixed` / `Removed`. BE API 의존 사항은 `Notes`, 테스트 추가는 `Tests` 섹션 활용. 인증·인가·토큰 등 보안에 직접 관련된 변경은 `Security` 섹션(Keep a Changelog 표준 섹션, 실사용 선례: `CHANGELOG.md`의 FCM 토큰 재등록 항목 — [PR #246](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/246)).
- `docs` / `style` / `chore` 등 사용자 영향 없는 변경은 기록하지 않는다.
- **되돌린(revert) PR의 항목은 원래 항목이 어느 섹션에 있느냐로 처리한다**(2026-11-12 사용자 결정). 그 전에는 FE [#170](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/170)이 원래 항목을 두고 철회 항목을 더했고, BE [#182](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/182)는 원래 항목을 지워 둘이 달랐다.
  - 원래 항목이 아직 `[Unreleased]`에 있으면 revert PR에서 그 항목을 지운다(BE #182, `docs/DECISIONS.md` 2026-09-06 "필터 초기화 버튼" 항목과 같은 방식). 릴리즈된 적 없는 변경이라 다음 릴리즈 노트에 "더했다가 뺐다"를 남기면 독자가 받은 적 없는 변경을 읽게 된다.
  - 원래 항목이 이미 `## [X.Y.Z]` 섹션에 있으면 그 섹션은 고치지 않는다. `.github/workflows/release.yml`은 그 버전의 태그가 없을 때 한 번만 섹션을 GitHub Release 본문으로 복사하고 태그가 있으면 건너뛰어서, 나중에 섹션을 고치면 Release 본문과 어긋난다. 대신 `[Unreleased]`에 새 항목을 더한다 — 기능이 없어지면 `Removed`, 동작이 예전으로 돌아가면 `Changed`(Keep a Changelog의 변경 유형에 "되돌림"은 따로 없다). 요약 줄은 `` `스코프` vX.Y.Z의 '<원래 요약>'을 되돌림 ``으로 쓰고(72자를 넘으면 원래 요약을 줄인다), 파일 목록 괄호 끝에 원래 PR과 revert PR 링크를 둘 다 단다.
  - `[YANKED]`는 쓰지 않는다. [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/)("삭제된 릴리즈(Yanked release)는 어떻게 하나요?")는 이 표시를 _"심각한 버그나 보안 이슈 때문에 소스에서 들어내 버린 버전"_ 에 붙이라고 하는데, 이 앱은 운영에 한 버전만 떠 있는 웹 앱이라 사용자가 골라 받을 옛 버전이 없다. 또 `release.yml:28`은 최신 버전 줄을 날짜로 끝나는 줄로만 찾아, 뒤에 `[YANKED]`를 붙인 줄은 건너뛴다.

**항목 포맷** — 한 줄 요약 + 접힌 상세로 훑어볼 수 있게 쓴다.

```markdown
- `post` 게시글 등록 시 북마크 폴더를 함께 지정 가능
  <details><summary>배경·구현</summary>

  지금까지는 등록 후 목록에서 북마크 버튼을 다시 눌러야 했다. 카테고리 선택 아래에
  북마크 필드를 추가해, 등록 제출 한 번으로 함께 처리한다.
  (`features/post/create/ui/PostCreateBookmarkFolderField.tsx`(신규),
  [PR #21](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/21))

  </details>
```

- 요약 줄: `` `스코프` `` + 공백 + 한 줄(72자 이내, 줄바꿈·마침표 없음). 굵게(`**`) 쓰지 않는다.
  (문자 수 기준. 0.1.0~0.14.0대 과거 릴리즈 섹션에 초과 항목이 일부 남아 있으나
  소급 적용하지 않는다 — `[Unreleased]` 신규 항목은 전부 이 규칙을 지킨다.)
  스코프는 `post` `comment` `auth` `user` `bookmark` `common` `shared` `infra` 중 하나
  (2026-09-10 정정: FSD 레이어가 아니라 CHANGELOG 독자가 체감하는 변경 영역 기준이다 —
  실측 결과 `post`~`common`은 단일 엔티티에 갇힌 변경, `shared`는 여러 도메인에 걸치거나
  특정 엔티티 소유가 아닌 cross-cutting 변경, `infra`는 배포·CI·빌드처럼 FSD 레이어
  밖의 관심사에 쓰이고 있었다).
- 상세 블록: `<summary>`는 `배경·구현`으로 통일. `<summary>` 다음과 `</details>` 앞에 빈 줄을
  반드시 넣는다(없으면 GitHub이 안의 마크다운을 파싱하지 않는다). 배경·트레이드오프·영향
  파일 목록을 요약 없이 그대로 적는다 — 짧은 항목은 상세 블록을 생략해도 된다.
- **PR이 만들어지면 그 항목의 파일 목록 끝에 PR 링크를 추가한다.** 처음 커밋 시점엔 PR 번호를 아직 모르므로 `[Unreleased]` 항목 추가 커밋에는 포함하지 못한다 — `gh pr create`로 PR을 만든 직후 그 URL을 `[PR #NN](URL)` 형식으로 파일 목록 괄호 끝에 덧붙이고, 후속 커밋을 쌓지 말고 브랜치의 마지막 커밋에 합친다 — `git commit --amend --no-edit -- CHANGELOG.md` 후 `git push --force-with-lease`(머지 전, 같은 브랜치). 저장소 설정 `squash_merge_commit_message=COMMIT_MESSAGES` 때문에 후속 커밋을 쌓으면 그 메시지가 squash 커밋 본문에 그대로 붙는다. 커밋 해시가 아니라 PR을 가리키는 이유: 이 레포는 항상 워크트리+PR을 거쳐 머지되어 PR이 늘 존재하고, PR 번호는 생성 시점에 고정돼 이후 같은 브랜치에 커밋이 늘거나 rebase가 일어나도 바뀌지 않는 반면 커밋 해시는 amend·force-push로 쉽게 깨진다. PR 없이 직접 머지하는 예외 상황이면 커밋 해시 링크로 대체한다. 이 규칙은 지금부터의 새 항목에만 적용하고 기존 항목은 소급 적용하지 않는다(전체 기록: `docs/DECISIONS.md` "CHANGELOG 항목에서 커밋/PR 상세로 연결되는 링크 추가" 참고).
- **rebase·병합에서 CHANGELOG가 충돌하면 양쪽 항목을 모두 남긴다.** 2026-10-14까지는 `.gitattributes`의 `merge=union`이 충돌 없이 합치면서 한쪽 항목의 `</details>`를 조용히 지웠다(경위 `docs/CI-CHECK-GATE.md` §9.6). 지금은 같은 자리에 항목이 겹치면 충돌로 멈춘다 — 충돌 표시 안의 두 항목을 모두 살리고, 각 항목이 `</details>`와 빈 줄로 끝나는지 본 뒤 `pnpm check:docs`로 짝을 확인한다(push할 때 `pre-push` 훅도 같은 검사를 돈다).
- `### Notes`는 접지 않는다 — BE 배포 순서 정보라 항상 보여야 한다.
- **상세 블록 안 문단을 손으로 여러 줄로 줄바꿈하지 않는다.** 리스트 항목(`- `) 안의
  `<details>` 블록은 이어지는 모든 줄이 그 리스트의 들여쓰기(2칸)를 따라야 하는데,
  사람이 임의로 줄바꿈하면 그 규칙을 놓친 줄이 생기기 쉽다. 그러면 Prettier의 마크다운
  포맷터가 **파일을 다시 포맷할 때마다 `</details>` 들여쓰기가 계속 늘어나는
  non-idempotent 상태**가 된다 — `git commit`의 `lint-staged`(`prettier --write` 1회만
  실행)는 이 상태를 못 잡고 그대로 커밋시키며, CI의 `pnpm check`(`format:check`)에서야
  뒤늦게 걸린다(2026-09-06 하루에 서로 다른 두 세션에서 각각 재현 —
  `docs/CI-CHECK-GATE.md` §9.3, `docs/DECISIONS.md`). **문단은 아무리 길어도 한 줄로
  써서 Prettier(`proseWrap: preserve`이므로 줄바꿈 없이 그대로 유지됨)가 줄바꿈을
  전담하게 한다.** 부득이 손으로 줄바꿈했다면 커밋 전 `pnpm lint`가 아니라
  `pnpm format:check`(또는 `pnpm check` 전체)를 직접 실행해 확인한다 — lint 통과가
  format:check 통과를 보장하지 않는다.

**릴리즈 시점** (버전 확정)

1. `[Unreleased]` 항목들을 새 버전 섹션 `## [X.Y.Z] - YYYY-MM-DD` 으로 승격 (빈 `[Unreleased]` 유지), 하단 compare 링크 갱신 (`https://github.com/BAECHAN/link-sphere_FE_NEW`)
2. API 계약(BE 의존 사항)이 바뀌었다면 `docs/VERSION-COMPATIBILITY.md`에도 상대 레포 최소 버전 행 추가
3. `chore(release): vX.Y.Z` 커밋을 워크트리 브랜치에 올려 **PR로 머지**한다(#340 방식). main 규칙셋이 필수 체크를 요구하고 사람에게 예외가 없어 `git push origin main`은 거절된다(`GH013`, 2026-10-14부터 — `docs/CI-CHECK-GATE.md` §6 "main 규칙셋"). 머지되면 아래 4번의 `release.yml`이 main push를 감지한다
4. **태그·GitHub Release는 수동으로 만들지 않는다** — `.github/workflows/release.yml`이 `CHANGELOG.md` push를 감지해 최신 버전 섹션을 파싱, 동명 태그가 없으면 자동으로 태그 생성 + `gh release create`까지 수행한다(이미 있으면 스킵하는 멱등 동작). `git tag`/`gh release create`를 직접 실행할 필요 없음.

- 버전 체계 기준점: `0.1.0`부터 시작(정식 릴리즈 전 개발 단계 = `0.x`). 현재 버전은
  `CHANGELOG.md` 최상단(가장 최근 `## [X.Y.Z]` 섹션 또는 하단 compare 링크)에서 확인한다 —
  이 값은 릴리즈마다 바뀌므로 여기 고정된 숫자로 적지 않는다. `package.json`의 `version`은
  `0.0.0`으로 고정돼 있고 쓰지 않는다(`release.yml`도 이 필드를 참조하지 않는다)

## 공용 UI 패키지 이력 (changeset)

공용 UI 패키지 `@baechan/ui`(`packages/ui`)의 버전과 이력은 앱과 따로 [changesets](https://github.com/changesets/changesets)로
관리한다(2026-12-15, `docs/plans/2026-12-15-design-system-publish-3b.md`). 앱 이력은 루트 `CHANGELOG.md`, 패키지 이력은
`packages/ui/CHANGELOG.md`다. 부품을 고쳐 앱 화면도 바뀌면 둘 다 쓴다 — 독자가 다르다(앱 사용자와 패키지를 설치해 쓰는 개발자).

**패키지를 고친 PR마다** `.changeset/<영어-단어-몇-개>.md`를 하나 커밋한다. `pnpm changeset add`가 물어보며 만들고, 손으로 써도
된다.

```markdown
---
'@baechan/ui': patch
---

`Button`의 `size="sm"`에서 아이콘과 글자 사이가 좁던 것을 고쳤습니다.
```

- 본문은 패키지를 설치해 쓰는 사람이 읽는다. 무엇이 달라지고 무엇을 고쳐야 하는지를 해요체가 아닌 `packages/ui/README.md`와 같은
  말투(`~습니다`)로 쓰고, 저장소 안 사정(PR 순서, 내부 파일 이름)은 적지 않는다.
- 올리는 정도는 아래 표로 정한다.

| 종류    | 언제                                                                                                                                            |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `major` | 쓰는 쪽이 고쳐야 하는 변경(속성·import 경로를 없애거나 이름을 바꿈, `UiTexts`에 꼭 넣어야 하는 문구를 더함), 겉모습 변경(색·간격·크기, 토큰 값) |
| `minor` | 새 부품, 새 속성, 새로 여는 경로                                                                                                                |
| `patch` | 버그 수정, 잘못된 모양을 바로잡는 것(대비 미달 등), 의존성 올림, 그 밖에 쓰는 쪽이 고칠 것이 없는 변경                                          |
| 빈 파일 | 설치해 쓰는 사람에게 닿지 않는 변경. `pnpm changeset add --empty`로 만든다                                                                      |

- 부품의 상태에 따라 달라지는 것(순서는 `docs/DESIGN-SYSTEM-OPERATIONS.md`): `Experimental` 부품은 이름·모양을 바꾸거나 없애도 `minor`다.
  `Ready`로 올리는 것과 폐기 예정으로 알리는 것도 `minor`, 폐기 예정이던 것을 지우는 것은 `major`다.
- 이 약속은 1.0.0부터다(2026-12-16, 이유와 버린 대안은 `docs/DECISIONS.md` "공용 UI 1.0.0"). CI는 파일이 있는지만 보고 정도가 맞는지는
  보지 못한다. `major`는 병합하면 주 버전이 오르므로 PR 본문에 무엇이 깨지는지 적는다.

- 스토리·부품 문서(MDX)·테스트만 고친 PR에는 필요 없다(`.changeset/config.json`의 `changedFilePatterns`). 상태 태그를 `ready`로 올린
  PR만 예외다. 버전 약속이 달라지므로 손으로 넣는다(CI는 빠져도 알려 주지 않는다).
- 확인은 커밋한 뒤 `pnpm check:changeset`. CI "공용 UI changeset 확인"이 같은 명령을 돌린다.
- 버전을 올릴 때는 워크트리에서 `pnpm changeset version`을 돌린다. 쌓인 파일이 `packages/ui/CHANGELOG.md`로 합쳐지며 지워지고
  `packages/ui/package.json`의 `version`이 오른다. 둘 다 손으로 고치지 않는다. 그 변경을 담은 PR을 병합하면
  CI가 npm에 바로 올린다(`docs/DEPLOY.md` "공용 UI 패키지 게시 (npm)").
