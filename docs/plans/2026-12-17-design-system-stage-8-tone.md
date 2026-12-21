# 디자인 시스템 8단계: 배지의 뜻 색, 말풍선 색, 버튼 글자색

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #767 · 2026-12-17 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(린트 규칙): 배지 토큰의 키를 모양-뜻 순(`default-positive`)이 아니라 뜻-모양 순(`positive-default`)으로 적음 — `outline-warning`이 옛 색 이름을 막는 린트에 걸린다. 화면과 `Badge`의 속성은 계획과 같다
- 계획에 없던 변경(필수): 댓글의 좋아요와 답글 버튼에도 `text-inherit`를 더함 — 계획을 세울 때의 조사에서 빠진 두 곳이고, 그대로 두면 흐린 회색이던 글자가 본문색으로 바뀐다
- 계획에 없던 변경(필수): Esc로 창을 닫는 e2e의 방법을 바꿈 — #766에서 올린 Radix가 테스트의 준비 신호를 바꿔 CI의 e2e가 흔들렸다. 앱 코드는 그대로다(`docs/E2E-FLAKY.md` §9.5)
- 계획에 없던 변경(보강): 쓰는 쪽이 준 색이 `tone`보다 앞서는지 보는 테스트, 버튼 부품 문서의 `text-inherit` 안내, 배지 문서의 목록 지침
- 계획에 없던 변경(보강): 문서 동기화 — 디자인 시스템 문서의 색 개수와 실측, 폐기 절차의 CI 한계, 아이콘 원과 폼 알림을 새 옅은 바탕으로 옮기지 않은 이유
- Phase 5(1.2.0 게시, 게시본으로 다시 확인, 시험 환경 삭제, 로드맵 "완료")는 다음 PR에서 한다
- Phase 5 마침(2026-12-18): 1.2.0 게시(#769). npm에서 받은 1.2.0으로 세 문제가 풀린 것을 다시 확인했고, 시험 환경을 지운 뒤 로드맵 8단계를 "완료"로 적었다(#770)
- "남은 것"의 배지 `destructive` 삭제 마침(2026-12-21): 2.0.0을 내기 직전에 지웠다(#815, 사용자 결정)

<!-- plan-result:end -->

> 다른 비공개 프로젝트에서 써 보고 남은 세 가지를 `@baechan/ui` 1.2.0에서 고친다. 배지에 성공·주의·위험·안내 색(`tone`)을 더하고, 말풍선이 포인트 색을 따라가지 않게 하고, `outline`·`ghost` 버튼의 글자색을 부품이 정하게 한다. 이 앱의 화면은 바뀌지 않는다.

## Context

- **왜 하나**: 시험에서 찾은 문제 가운데 셋이 남았다([로드맵 "다른 프로젝트에서 써 본 결과"](../DESIGN-SYSTEM-ROADMAP.md#5-단계)). 설치·안내 글 문제는 #766에서 끝났다.
- **끝 상태**: 시험 프로젝트에서 세 문제가 풀린 것을 확인하고, 1.2.0이 npm에 올라가고, 로드맵의 8단계가 "완료"가 된다.

| 문제 | 지금 | 당근 SEED | 토스 TDS | 고친 뒤 |
| --- | --- | --- | --- | --- |
| 말풍선 | 포인트 색을 파랑으로 바꾸면 말풍선도 파래진다 | 말풍선(help-bubble)은 포인트 색과 다른 무채색 `bg.neutral-solid` | [문서](https://tossmini-docs.toss.im/tds-mobile/components/tooltip/)에 색 설명 없음 | 무채색 토큰을 따로 두어 늘 검정(어두운 테마에서는 밝은 회색) |
| 버튼 | `outline`·`ghost`는 글자색이 없어, 흐린 글 안에 두면 막힌 버튼처럼 보인다 | `neutralOutline`의 글자색은 `fg.neutral`로 부품이 정한다 | 기본 글자색 설명 없음 | 본문색으로 정한다 |
| 배지 | 성공·주의 색이 없어 직접 칠해야 한다 | 모양(`variant`)과 뜻(`tone`)을 따로 고른다 | 모양(`variant`)과 색(`color`)을 따로 고른다 | 모양은 그대로 두고 `tone`을 더한다 |

```mermaid
flowchart LR
  P["팔레트<br/>색 단계 14개 추가"] --> S["의미 색<br/>10개 추가"]
  S --> B["Badge<br/>tone 4가지 × 모양 3가지"]
  S --> T["Tooltip·Kbd<br/>포인트 색에서 분리"]
  S --> U["Button<br/>outline·ghost 글자색"]
  B --> V["시험 프로젝트에서 확인"]
  T --> V
  U --> V
  V --> M["PR 1 병합"]
  M --> R["PR 2: 1.2.0<br/>병합하면 npm에 공개"]
  R --> D["시험 환경 삭제<br/>8단계 완료"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 옅은 배지의 글자 | 같은 계열의 진한 글자 (12-17 사용자) | 당근과 같은 방식이다. 기각: 본문색 글자 |
| `tone`을 쓸 수 있는 모양 | 채운 것, 옅은 것, 테두리 모두 (12-17 사용자) | 기각: 옅은 것만 |
| `variant="destructive"` 배지 | 1.2.0에서 `@deprecated`로 알리고 2.0.0에서 지운다. 그때까지 똑같이 보인다 (12-17 사용자) | [폐기 절차](../DESIGN-SYSTEM-OPERATIONS.md#부품이나-속성을-없앨-때)의 첫 사례다. 버튼의 `destructive`는 뜻이 하나뿐이라 그대로 둔다 |
| 말풍선·버튼을 담을 버전 | 1.2.0 (12-17 사용자) | 잘못 그려지던 것을 바로잡는 일로 본다. 무엇이 달라지는지 changeset에 적는다 |
| **어두운 테마의 위험 글자** | 이미 있는 `fg.critical-contrast`를 쓴다 | **보신 미리보기와 다른 한 곳이다.** 미리보기는 옅은 분홍이었고(대비 7.7), 이것은 그보다 진한 빨강이다(대비 4.83, 기준 4.5). 당근도 같은 이름을 쓴다. 이름의 값을 분홍으로 바꾸면 이 앱의 삭제 메뉴 색까지 바뀌고, 이름을 하나 더 만들면 같은 뜻의 색이 둘이 된다 |
| 테두리 배지의 선 | 이미 있는 `stroke.<뜻>-solid`에 투명도 45% | 미리보기와 같은 색이다. 없는 `stroke.positive-solid` 하나만 더한다. 기각: 당근처럼 `stroke.<뜻>-weak` 넷을 더하기(쓰는 곳이 배지뿐이다) |
| `destructive`와 `tone`을 함께 적으면 | `tone`을 무시한다 | 없앨 값이 지금과 똑같이 보이게 두려는 것이다. 속성 설명에 적는다 |
| 토큰에 적는 방법 | 부품 토큰의 `variant` 아래에 `default-positive`처럼 모양과 뜻을 이어 적는다 | 생성기를 고치지 않아도 된다. 부품은 cva의 `compoundVariants`로 읽는다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 버튼 글자색을 정해도 이 앱은 그대로라고 했는데(138상태 실측에서 차이 0), 빠진 화면이 있었다. 버전 화면의 노란 알림 띠는 배포된 빌드에서만 나온다. 그 안의 "새로고침" 버튼은 어두운 테마에서 노란 바탕에 흰 글자가 된다 | `VersionPage.tsx`의 그 버튼에 `text-inherit`를 더해 지금 색을 지킨다. 색 바탕 안에 놓인 다른 `outline`·`ghost` 버튼은 검색에서 나오지 않았다 |
| 말풍선 안의 단축키 칸(`Kbd`)도 포인트 색 위의 글자 이름을 쓴다 | 새 무채색 이름으로 함께 바꾼다. 지금 그 규칙이 걸리는 곳이 없어 화면은 그대로다 |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| 색 바탕 안에 `outline`·`ghost` 버튼을 둔 다른 프로젝트에서 글자색이 달라진다 | changeset에 `text-inherit`로 되돌리는 법을 적는다 |
| 포인트 색을 바꾼 프로젝트의 말풍선이 무채색으로 돌아온다 | 의도한 변화다. changeset에 `--bui-color-bg-neutral-solid`를 덮어쓰면 된다고 적는다 |
| 공개 저장소에 시험 프로젝트가 드러난다 | PR을 열기 전에 diff·본문·커밋 메시지에서 이름과 고유한 낱말을 찾는다. 그쪽 화면은 대화에서만 보여 드린다 |

## 세부 계획

### Phase 1 — 토큰

원본만 고치고 `pnpm tokens`로 생성물(`tokens.gen.css`, `tokens.gen.ts`, 레시피, `docs/DESIGN-TOKENS.md`)을 다시 만든다.

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/tokens/palette.tokens.json` | 미리보기에 쓴 값을 단계로 더한다: green 100·300·900·950, yellow 100·400·900·950, red 50·950, blue 50·300·800·950. 번호는 파일의 규칙대로 명도가 가장 가까운 Tailwind 단계다 |
| `packages/ui/tokens/color.tokens.json`, `color.dark.tokens.json` | `bg.{positive,warning,critical,informative}-weak`, `fg.{positive,warning,informative}-contrast`, `stroke.positive-solid`, `bg.neutral-solid`, `fg.on-neutral-solid`(뒤의 둘은 지금 말풍선과 같은 값) |
| `packages/ui/tokens/components/tooltip.tokens.json` | 바탕과 글자를 `neutral-solid` 짝으로. 설명 글도 고친다 |
| `packages/ui/tokens/components/button.tokens.json` | `outline`·`ghost`에 `foreground: fg.neutral` |
| `packages/ui/tokens/components/badge.tokens.json` | 조합 12개. 채운 것은 `bg.<뜻>-solid` + `fg.on-<뜻>-solid`, 옅은 것은 `bg.<뜻>-weak` + `fg.<뜻>-contrast`, 테두리는 선 45% + `fg.<뜻>-contrast` |

### Phase 2 — 부품과 이 앱

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/src/atoms/badge.tsx` | `tone?: 'positive' \| 'warning' \| 'critical' \| 'informative'`. 안 적으면 지금과 같다. `destructive` 값에 폐기 예정과 대신 쓸 것(`tone="critical"`)을 적는다 |
| `packages/ui/src/atoms/badge.test.tsx` (신규) | `tone`을 주면 모양마다 그 뜻의 색만 남는다, 안 주면 지금과 같은 클래스다, `destructive`는 `tone`을 무시한다 |
| `packages/ui/src/atoms/badge.stories.tsx`, `badge.mdx` | 뜻 × 모양 표 스토리. 뜻마다 언제 쓰는지, `destructive`에서 옮기는 법. 예제에서 `destructive`를 뺀다 |
| `packages/ui/src/atoms/button.stories.tsx` | 흐린 글 안에 둔 버튼이 본문색인지 보는 스토리(`play`) |
| `packages/ui/src/atoms/kbd.tsx` | 말풍선 안 글자를 `fg.on-neutral-solid`로 |
| `src/pages/version/VersionPage.tsx` | 노란 띠 안 버튼에 `text-inherit` |

`@deprecated`는 속성 전체가 아니라 값 하나에 걸어야 한다. 주석만으로 편집기에 보이지 않으면 속성 설명과 부품 문서에 적는 것으로 하고, 확인한 결과를 폐기 절차 문서에 더한다.

### Phase 3 — 문서와 기록

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/README.md` "앱에 맞추기" | "`Tooltip`의 바탕도 이 색을 따릅니다" 줄 삭제 |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.4 | `tone`을 쓰는 첫 부품이 배지라는 것, 버튼의 `destructive`를 옮기지 않은 이유, "다시 볼 조건" 첫 항목 정리 |
| `docs/DESIGN-SYSTEM.md` §5, `.claude/skills/design-tokens/SKILL.md` | 새 색 이름과 배지·말풍선·버튼 서술 |
| `docs/DESIGN-SYSTEM-OPERATIONS.md` | 속성의 값 하나를 없앨 때의 방법 |
| `docs/DESIGN-SYSTEM-ROADMAP.md` | "남았다" 세 줄을 "고쳤다"로 |
| `.changeset/*.md` (신규) | `minor`. 달라지는 것 셋과 되돌리는 법 |
| `docs/plans/2026-12-17-design-system-stage-8-tone.md` (신규), `docs/PLANS-INDEX.md` | 이 계획의 사본, `pnpm docs:index` |

앱 화면이 바뀌지 않으므로 루트 `CHANGELOG.md`에는 적지 않는다.

### Phase 4 — 시험 프로젝트에서 확인하고 PR 1

1. `pnpm pack:ui`로 만든 포장본을 시험 브랜치에 설치한다.
2. 포인트 색이 파랑인 채로 말풍선이 무채색인지, 흐린 글 안의 버튼이 본문색인지 본다. 상태 배지를 `Badge`의 `tone`으로 바꿔 전후를 나란히 본다.
3. 배지 12가지를 두 테마로 찍어 보여 드리고 병합 승인을 받는다.

### Phase 5 — 1.2.0과 마무리 (PR 2)

1. `pnpm changeset version`으로 1.2.0을 만든다. #766의 수정도 함께 담긴다. **이 PR의 병합이 npm 게시 승인이다.**
2. 게시된 1.2.0을 시험 브랜치에 npm으로 설치해 한 번 더 확인한다.
3. 시험 환경을 지운다: 이름이 `ui-trial`인 컨테이너와 볼륨, 시험 워크트리와 브랜치. 그 프로젝트의 `main`·원격·커밋 안 한 작업이 처음과 같은지 본다.
4. 로드맵 8단계를 "완료"로, 시험 계획과 이 계획의 결과 블록을 갱신한다. 2·3의 결과를 적는 일이라 문서만 고치는 PR을 하나 더 연다.

## 영향 범위

- **이 앱의 사용자**: 바뀌는 화면이 없다. `Badge`를 쓰는 두 곳(글 카드의 태그, 댓글 작성자)은 `tone`을 쓰지 않는다.
- **패키지를 쓰는 쪽**: 배지는 더해지기만 한다. 포인트 색을 바꾼 곳의 말풍선과, 글자색이 다른 영역 안의 `outline`·`ghost` 버튼은 보이는 색이 달라진다.
- **되돌리기**: PR 1은 되돌리면 된다. 게시한 1.2.0은 지우지 않고 다음 버전으로 고친다.

## 검증 방법

**완료 조건**

1. 배지 12가지의 글자 대비가 두 테마 모두 4.5 이상이다(계산된 색으로 잰 값, Storybook 접근성 검사 통과).
2. 이 앱의 화면이 그대로다.
   - `e2e/page-a11y`의 138상태에서 버튼·배지·말풍선의 계산된 색이 고치기 전과 같다.
   - 운영용 빌드로 버전 화면의 노란 띠를 띄워 두 테마에서 "새로고침" 글자색이 고치기 전과 같다.
3. 새 배지 테스트와 버튼 스토리가 고치기 전 코드에서 실패하고, 고친 뒤 통과한다.
4. 시험 프로젝트에서 세 문제가 풀렸다(화면과 계산된 색).
5. npm에서 받은 1.2.0으로 4가 다시 확인된다.

**돌릴 명령**: `pnpm check`, `pnpm test`, Storybook 테스트, `pnpm test:e2e`, `pnpm build:example`, `pnpm check:docs`, `pnpm check:changeset`, plan-verifier 대조, `pnpm check:pr-body`.

**바꾸면 안 되는 것**: 이 앱의 화면, 기존 색 이름과 값, `tone`을 안 쓴 배지, 부품 54개의 상태, 시험 프로젝트의 `main`·원격·기존 DB.

## 남은 것

- 배지의 `destructive` 삭제는 2.0.0에서 한다. 2.0.0을 언제 낼지는 정하지 않았다.
- 시험에서 적어만 둔 다섯 가지(안내 상자, 빈 화면의 제목·버튼 자리, 비밀번호 보기 버튼의 `aria-pressed`, `SearchInput` 바탕, 부품 묶음이 둘일 때의 용량)는 이번에도 고치지 않는다.
