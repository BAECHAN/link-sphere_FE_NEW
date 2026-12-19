# 범용 절차 3종을 사용자 범위 skill로 옮기기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #772 · 2026-12-19 대조 · 이탈 1 · 미구현 1(보완함) — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(절차): Phase 3 확인을 먼저 하려고 claude-base main 반영 전에 워크트리 사본으로 심링크와 포인터를 걸었다. 대화에서 알린 뒤 사용자가 main 반영을 지시했고(대화 12-19 14:39), 반영 뒤 메인 체크아웃 경로로 다시 걸어 빈 폴더 세션에서 네 skill이 보이는 것을 다시 확인했다
- 미구현 → 보완함: claude-base DECISIONS 2026-12-19 항목에 빠졌던 "계획 문서" 결정 행을 더했다(claude-base `24699f8`)
- 계획에 없던 변경(보강): PR 템플릿의 계획 절차 참조에 skill 이름을 더했다. claude-base README "지금 있는 것" 문장에 `skills/`를 더했다
- 같은 계획의 다른 레포 PR: BE #276
<!-- plan-result:end -->

> FE·BE 지침에 두 벌씩 적힌 절차(계획 → 대조 → PR 본문, CHANGELOG 형식, 워크트리 정리)를 claude-base `skills/`에 한 벌로 두고, 모든 프로젝트에서 쓸 수 있게 `~/.claude/skills/`에 연결한다. FE·BE 지침에는 그 레포의 사실만 남긴다. 2026-11-19 계획 Phase B의 B0·B1·B3를 지금 전제에 맞춰 다시 적은 것이고, B2(범용 메모 이전)는 이번 범위가 아니다.

## Context

- **왜 하나**: 같은 절차가 FE·BE 지침에 두 벌 있어 한쪽만 고쳐지고, 새 프로젝트에는 원칙만 따라오고 방법은 따라오지 않는다(claude-base `docs/plans/2026-11-19-settings-scope-audit.md` "점검 결과" 1~4번). 실행을 막던 실험 판정은 2026-12-19에 모두 끝났다(`docs/DECISIONS.md` 2026-12-19).
- **끝 상태**: 네 skill이 어느 폴더의 세션에서나 보이고 실제로 불린다. FE·BE 지침에서 옮긴 글이 빠지고, 각 레포의 사실만 남는다.

```mermaid
flowchart LR
  A["Phase 1<br/>claude-base 워크트리<br/>skill 4개 · 기록"] --> AM{"사용자 확인<br/>main ff"}
  AM --> L["Phase 2<br/>~/.claude/skills 심링크<br/>~/.claude/CLAUDE.md 포인터"]
  L --> V{"Phase 3<br/>보이고 불리나<br/>(claude -p)"}
  V -- "안 불림" --> S["멈추고 보고"]
  V -- "불림" --> F["Phase 4<br/>FE PR"]
  V -- "불림" --> B["Phase 4<br/>BE PR"]
```

### 다시 확인한 전제 (2026-12-19, B0)

| 확인 | 결과 |
| --- | --- |
| 막던 실험 | 없음. 완료 보고 검사도 12-19 판정 끝 |
| 이름 충돌 | `~/.claude/skills/`에는 동기화된 claude.ai skill 16개뿐이고 새 이름 4개와 겹치지 않는다 |
| 공통 지침 자리 | `~/project/claude-base/CLAUDE.md` 150줄로 예산(150) 꽉 참 → 11-19 계획의 대비책대로 포인터는 `~/.claude/CLAUDE.md`(16줄)에 |
| FE 계획 절 | 11-19 뒤에 "의도 대비 결과", "계획에 없던 변경의 승인"(12-15), "다이어그램 안전망"이 더해졌다. BE에는 셋 다 없다 |
| 경로 참조 | `plan-doc-structure`: FE `.claude/CLAUDE.md:44·61`, `.claude/rules/docs-format.md:54-55`. `changelog-release`는 이름을 유지해 FE 문서 7곳의 참조(`docs/DEPLOY.md`, `ci.yml:106`, `scripts/lib/changeset-check.js:2` 등)가 그대로 유효 |

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 범위 | skill 이전만. 범용 메모 이전은 다음 계획 (12-19 사용자) | 기각: 11-19 계획대로 메모까지 함께(메모 37개쯤 분류표 확인이 필요한 다른 성격의 일) |
| PR 본문 "계획에 없던 변경" 승인 표 | FE에만 둔다 (12-19 사용자, Claude 추천은 skill에 넣기) | BE·새 프로젝트는 공통 지침 "계획"의 원칙만 따른다 |
| skill에 넣는 기준 | 지금 FE·BE 양쪽에 있는 글의 공통 부분만. 한쪽에만 있는 것(FE의 의도 대비 결과, 승인 표, 되돌린 PR의 CHANGELOG 처리, 임시 병합 미리보기)은 그 레포에 남긴다 | 위 승인 표 결정과 같은 기준이다. 기각: FE 글을 통째로 올리기(BE에 없던 절차가 생긴다) |
| 포인터 자리 | `~/.claude/CLAUDE.md`에 "언제 읽는가" 3줄 | 공통 지침이 예산을 다 썼다. 11-19 계획의 대비책이다. 기각: 공통 예산 늘리기 |
| 계획 문서 | 새 계획으로 적고, 11-19 계획의 결과 블록에 "Phase B 중 B0·B1·B3 → 이 계획, B2는 아직"을 덧붙인다 | 11-19 계획이 "전제가 바뀌면 새 계획으로 대체"라고 적었다 |
| 11-19 계획에서 그대로 가져오는 결정 | skill 4개 이름, 심링크 연결, `changelog-release`는 이름 유지하고 형식만 빼기, `claudeMdExcludes` 줄은 FE·BE PR에서 삭제 | 2026-11-19 계획 승인 |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| skill이 덜 불려 절차를 건너뛴다(FE 메모리 "지침 파일 로드 조건 실측") | 포인터 3줄을 상시 지침에 두고, FE·BE 지침의 해당 절에도 "절차는 ○○ skill" 한 줄을 남긴다. Phase 3에서 BE 세션 호출을 확인하고, 안 불리면 FE·BE 글을 지우기 전에 멈춘다 |
| 심링크가 워크트리 사본을 가리켜 워크트리를 지우면 끊긴다 | 심링크는 main 반영 뒤 메인 체크아웃 경로(`~/project/claude-base/skills/<이름>`)로 만든다 |
| 이 기계 밖 세션(클라우드)에는 옮긴 글이 안 보인다 | 이미 FE·BE 지침 머리말에 적힌 한계다. FE·BE 지침에 남기는 한 줄 포인터에 이 사실을 덧붙이지는 않는다 |

## 세부 계획

### Phase 1 — claude-base (워크트리, 커밋 1개, 사용자 확인 뒤 main ff)

| 위치 | 변경 내용 |
| --- | --- |
| `skills/plan-doc-structure/SKILL.md` (신규) | FE `.claude/skills/plan-doc-structure/SKILL.md`를 옮긴다. FE 고유 언급(CI 잡 이름, `.claude/CLAUDE.md` 절 이름)은 "레포에 불변성 검사가 있으면" 식으로 일반화한다 |
| `skills/plan-pr-procedure/SKILL.md` (신규) | 계획 파일 커밋 위치, plan-verifier에 diff·대화 요약 파일을 넘기는 법(`scripts/session-digest.mjs`), PR 본문 `## 계획 대비 구현`, 구현 결과 블록 운영. 출처: FE "계획과 PR 본문"과 BE 32~55줄의 공통 부분 |
| `skills/changelog-format/SKILL.md` (신규) | Keep a Changelog + SemVer, 한글, `[Unreleased]`에 넣는 커밋 종류, 기본 섹션, 요약 줄 72자·`<details>` 형식(빈 줄 규칙), 릴리즈 때 버전 승격의 공통 순서. 출처: FE `changelog-release`와 BE 196~228줄의 공통 부분 |
| `skills/worktree-procedure/SKILL.md` (신규) | 만들기 전 미푸시 확인, 병합·배포 확인 뒤 정리, `ExitWorktree(remove)`가 거부될 때 수동 정리 세 조건, 깨진 등록의 `prune`. 출처: FE "워크트리"와 BE 96~127줄의 공통 부분 |
| `README.md` | "적용된 것" 표에 2026-12-19 행(skill 4개, 심링크, `~/.claude/CLAUDE.md` 포인터, 되돌리는 법), "`skills/`는 아직 없다" 문단 갱신 |
| `docs/ROADMAP.md` "판정 뒤로 미룬 일" 첫 행 | skill 부분 완료 표시, 범용 메모 이전만 남았다고 적는다 |
| `docs/DECISIONS.md` (새 항목) | 위 "판단이 필요했던 항목"의 결정 다섯 줄, 2026-11-19 항목을 가리킨다 |
| `docs/plans/2026-12-19-generic-procedures-to-skills.md` (신규) | 이 계획 사본 |
| `docs/plans/2026-11-19-settings-scope-audit.md` 결과 블록 | "Phase B의 B0·B1·B3 → 2026-12-19 계획, B2는 아직" 한 줄 |

### Phase 2 — 사용자 범위 연결 (git 밖)

| 위치 | 변경 내용 |
| --- | --- |
| `~/.claude/skills/<이름>` 4개 | `~/project/claude-base/skills/<이름>`으로 심링크 |
| `~/.claude/CLAUDE.md` | "범용 절차" 절 3줄: 계획을 쓰거나 PR을 열 때 `plan-doc-structure`·`plan-pr-procedure`, CHANGELOG를 쓸 때 `changelog-format`, 워크트리를 만들거나 지울 때 `worktree-procedure`를 먼저 읽는다 |

### Phase 3 — 보이고 불리는지 확인

| 확인 | 방법 |
| --- | --- |
| 어느 폴더에서나 보인다 | 스크래치패드의 빈 폴더와 BE 폴더에서 `claude -p --model haiku --output-format stream-json --verbose`의 초기화 이벤트 skill 목록에 네 이름이 있다 |
| 실제로 불린다 | BE 폴더 `claude -p`에 "가짜 계획 문서의 섹션 구조를 정해 줘"를 시켜(파일을 쓰지 않게 지시) 기록에 `plan-doc-structure` 호출이 남는다. 안 남으면 Phase 4 전에 멈추고 보고한다 |

측정 세션 id는 README 2026-12-19 행에 적는다(실험 측정에서 뺄 수 있게).

### Phase 4 — FE PR, BE PR (각 레포 워크트리, 서로 기다리지 않음)

**FE**

| 위치 | 변경 내용 |
| --- | --- |
| `.claude/CLAUDE.md` "계획과 PR 본문" | 공통 절차는 "`plan-pr-procedure`·`plan-doc-structure` skill" 한 줄로. FE 사실(`pnpm check:pr-body`, CI 잡 이름, 평가 워크플로 위치, 의도 대비 결과, 계획에 없던 변경 승인 표, 다이어그램 안전망)은 남긴다 |
| `.claude/CLAUDE.md` "워크트리" | 공통 절차(미푸시 확인, 정리, 수동 정리 세 조건, path 재진입 소유 문제)는 "`worktree-procedure` skill" 한 줄로. FE 사실(부트스트랩, dev 포트, ESLint ignore, 임시 병합 미리보기)은 남긴다 |
| `.claude/CLAUDE.md` "스킬" 표·"릴리즈노트" 절 | `plan-doc-structure` 행은 사용자 범위로 옮겼다고 표시, 릴리즈노트 절에 `changelog-format` 언급 |
| `.claude/skills/plan-doc-structure/` | 삭제 |
| `.claude/skills/changelog-release/SKILL.md` | 공통 형식은 `changelog-format` 포인터로 바꾸고 FE 고유(섹션 `Notes`·`Tests`·`Security`, 되돌린 PR 처리, 릴리즈 절차, 공용 UI 패키지 이력)는 남긴다 |
| `.claude/rules/docs-format.md:54-55` | skill 경로를 `~/project/claude-base/skills/plan-doc-structure/SKILL.md`로 |
| `.claude/settings.json` | `claudeMdExcludes` 줄 삭제(사용자 설정에 같은 값이 있다) |
| `docs/plans/2026-12-19-generic-procedures-to-skills.md` (신규), `docs/PLANS-INDEX.md` | 계획 사본과 `pnpm docs:index` |

**BE**

| 위치 | 변경 내용 |
| --- | --- |
| `.claude/CLAUDE.md` "계획과 PR 본문"(32~55줄) | 공통 절차는 skill 한 줄로. BE 사실(CI "docs/plans 불변성 확인" 스텝 이름, 근거 계획 경로)만 남긴다 |
| `.claude/CLAUDE.md` "워크트리"(96~127줄) | 공통 절차는 skill 한 줄로. BE 사실(부트스트랩 스크립트, `bootRun` 포트, lint ignore 확인)만 남긴다 |
| `.claude/CLAUDE.md` "릴리즈노트"(196~228줄) | 공통 형식은 `changelog-format` 한 줄로. BE 고유(스코프 목록, `Migration`·`Notes`를 접지 않음, VERSION-COMPATIBILITY 갱신, release PR·`release.yml`)는 남긴다 |
| `.claude/settings.json` | `claudeMdExcludes` 줄 삭제 |
| `docs/plans/2026-12-19-generic-procedures-to-skills.md` (신규) | 계획 사본 |

각 PR은 plan-verifier 대조 뒤 결과 블록을 계획 사본에 붙이고 연다. 병합은 PR마다 사용자 승인을 받는다.

## 영향 범위

- **모든 프로젝트 세션**: skill 설명 4개와 포인터 3줄이 상시 컨텍스트에 더해진다.
- **FE·BE 세션**: 지침 줄이 줄어든다(전후 `wc -l`을 PR 본문에 적는다). 옮긴 절차는 skill을 읽어야 보인다.
- **배포**: FE·BE 모두 `.claude/`·`docs/`만 바뀌어 앱 배포가 돌지 않는다. CHANGELOG에는 적지 않는다.
- **되돌리기**: 역순(FE·BE PR revert → `~/.claude` 심링크·포인터 제거 → claude-base 커밋 revert 뒤 ff).

## 검증 방법

**완료 조건**

1. Phase 3의 두 확인이 통과한다(초기화 이벤트의 skill 이름, BE 세션의 호출 기록).
2. claude-base `node --test hooks/*.test.mjs` 통과, 공통 지침 150줄 그대로(`wc -l`).
3. FE: `pnpm check:docs`, `pnpm check:pr-body`, CI 통과. BE: CI 통과.
4. 옮긴 절차의 문장이 skill에 빠짐없이 있다. FE·BE에서 지운 문장마다 skill의 같은 문장이나 FE·BE에 남긴 문장이 있는지 plan-verifier가 대조한다.
5. FE·BE `.claude/CLAUDE.md`의 줄 수가 줄었다(전후 `wc -l`).

**바꾸면 안 되는 것**: 훅 코드와 등록, 공통 지침 `CLAUDE.md`, FE `changelog-release`의 이름과 FE 고유 절차, FE·BE `rules/docs-format.md`의 형식 규칙 본문, 옛 계획 원문과 DECISIONS 과거 항목, FE·BE 메모리.

## 남은 것

- 범용 메모 이전(11-19 계획 B2)은 다음 계획으로 미룬다. ROADMAP에 남긴다.
- infra 지침의 워크트리 문구는 이번에 건드리지 않는다(11-19 계획 "넣지 않은 관찰").
