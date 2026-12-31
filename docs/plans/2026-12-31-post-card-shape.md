# 글 카드 모양 네 가지와 필터 칩 움직임 다듬기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #920 · 2026-12-31 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(절차) → 보완함: 네 조건을 시안과 나란히 보여 준 뒤 대조하기로 했는데, 대조 전에는 폰·밝은 테마의 고치기 전후 한 장과 칩 녹화만 보여 줌. 대조 뒤 폰·컴퓨터를 시안과 나란히 놓은 그림을 보여 줌(어두운 테마는 시안이 없어 고친 화면만)
- 미구현 → 보완함: 카드 테두리에서 제목까지의 거리 단언. 제목과 설명에는 원래 2px 들여쓰기가 있어 실제 거리는 16px이 아니라 18px이고(고른 시안도 같음), 그 값으로 단언을 더함
- 계획에 없던 변경(보강): 폰과 컴퓨터가 함께 쓰는 e2e 사례 파일, 숨긴 글 화면의 안내와 내 댓글 카드의 여백·띠 단언
- 계획에 없던 변경(보강): 문서 동기화 — `docs/TESTING.md`의 새 e2e 행, `docs/POST.md`의 모양 안내, 기존 e2e 두 파일·주석의 숫자, 다른 문서의 줄 번호

<!-- plan-result:end -->

> 글 카드의 여백·폰 제목 크기·태그 모양·버튼 줄 자리를 고치고, 내 댓글 카드 여백과 필터 칩이 2px 움직이는 것도 함께 고친다. PR 하나이고 API와 데이터는 바꾸지 않는다.

## Context

2026-12-31 디자인 점검에서 나온 여섯 가지를 시안으로 하나씩 보고 정했다. 그중 네 가지를 먼저 고친다. 범위 칩 색은 그대로
두고, 북마크 한 줄 목록은 이 PR 다음에 따로 계획한다.

| # | 지금 | 고친 뒤 |
| --- | --- | --- |
| 1 | 글 카드 안쪽 여백이 위아래 36px, 좌우 12px이다. 카드의 기본 여백(24px)에 부위 여백(12px)이 더해진다 | 사방 16px |
| 2 | 폰에서 카드 제목이 설명과 같은 14px이다 | 폰 제목 16px(줄 높이 22px, 두께 700). 컴퓨터 18px과 글 화면 제목은 그대로 |
| 3 | 누를 수 없는 태그가 누를 수 있는 카테고리 칩과 같은 알약 모양이다 | 태그만 네모 라벨(모서리 6px) |
| 4 | 같은 줄의 긴 카드에 높이를 맞춘 짧은 카드는 버튼 줄 아래가 빈다(시안에서 282px) | 버튼 줄이 카드 맨 아래에 붙는다 |
| 5 | 필터 칩을 켜면 폭이 2px 줄어 옆 칩이 움직인다(88.36 → 86.36px) | 켜고 꺼도 폭이 같다 |
| 6 | 내 댓글 카드의 여백이 12px이다 | 16px. 글 카드와 글자 시작 위치가 같다 |

1~5번의 숫자는 가짜 데이터를 넣은 로컬 화면에서 직접 쟀다.

## 대화와 달라진 점

- 태그 모서리: 시안에는 4px로 적었는데 앱의 가장 작은 단계가 6px이라 6px로 한다. 답(질문 12-31 "달라진 점"): 6px로.
- 필터 칩 2px: 네 가지에 없던 것을 더했다. 답(질문 12-31 "칩 움직임"): 함께 고치기.
- 내 댓글 카드: 2026-09-17에 카드 여백을 12px로 통일한 기록(`docs/DESIGN-SYSTEM.md:2207`)을 시안 뒤에 찾았다. 답(질문 12-31 "달라진 점"): 댓글 카드도 16px. 폰 북마크 폴더 카드는 한 줄에 두 개라 좁아서 12px로 둔다.

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 카드 여백 | 사방 16px (**사용자**, 시안) | Material Android 카드 예제도 16dp다([Card.md](https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md)). 피드 위 필터 상자의 안쪽 여백과 같다 |
| 폰 제목 | 16px (**사용자**, 시안) | 18px은 화면 제목(20px)과 차이가 작아 고르지 않음 |
| 태그 | 네모 라벨 (**사용자**, 시안) | 글자만 두는 안은 고르지 않음. SEED도 [Badge](https://seed-design.io/docs/components/badge)는 작은 모서리, [Chip](https://seed-design.io/docs/components/chip)은 알약이다. 댓글의 글쓴이 배지와 카테고리 칩은 그대로 둔다 |
| 버튼 줄 | 카드 맨 아래 (**사용자**, 시안) | [Inclusive Components](https://inclusive-components.design/cards/)의 `margin-top: auto`와 같은 방식. 같은 줄 카드의 높이를 맞추는 결정(`docs/DECISIONS.md:3885`)은 유지 |
| 제목 크기를 바꿀 곳 | 앱에서만 (**사용자**, 카드 12-31) | 패키지 토큰을 바꾸면 버전 약속에 따라 3.0.0을 내야 한다 |
| "새로운 기능" 화면 | 올리지 않음 (**사용자**, 카드 12-31) | 새 기능이 아니라 모양을 다듬는 것이다 |
| 앱에서 바꾸는 방법 | `globals.css`에 `@theme` 블록을 두고 `--text-card-title` 값을 덮는다 (Claude) | 설치된 Tailwind 4.3.5로 컴파일해 뒤에 적은 값이 이기고 두께 700은 남는 것을 확인했다. 카드에 `text-t5` 같은 눈금 클래스를 직접 쓰면 역할 이름과 두께를 잃는다 |
| 카드 최소 폭 | 같은 방법으로 다시 재서 정한다. 300px 근처로 예상 (Claude) | 좌우가 8px 늘어 292px이면 버튼 줄이 두 줄로 꺾일 수 있다. 300px이어도 800·1024·1200·1280px의 열 수는 지금과 같다고 계산된다. **대가**: 경계에 걸친 창은 한 열 줄어든다. 사이드바를 펼친 컴퓨터에서 창 폭이 약 1212~1235px이면 3열이 2열이 된다(계산값) |
| 칩을 고치는 자리 | 투명 테두리를 켜짐·꺼짐 공통으로 옮긴다. changeset은 `patch` (Claude) | 잘못된 움직임을 바로잡는 것이다. 공개 경로는 늘지 않는다 |
| 새로 만드는 부품·훅 | 없음 | 있는 클래스와 토큰만 쓴다 |

## 세부 계획

실패하는 e2e를 먼저 쓰고 고치기 전의 실패 출력을 남긴 뒤 고친다. 제목·여백은 단위 테스트(jsdom)로 잴 수 없다.

| 위치 | 변경 내용 |
| --- | --- |
| `src/widgets/post/post-card/ui/PostCard.tsx` | 1번. `Card`에 `py-4`, 머리 `px-4 pb-1`, 본문 `px-4 pb-3`, 버튼 줄 `px-4`. 부위 사이 간격은 지금 그대로 |
| 같은 파일 119~124행 | 숨긴 글. 목록의 띠는 `-mt-4 mb-2`, 글 화면의 안내는 `mx-4 mb-2`(음수 여백 없앰). 주석의 `py-6`도 고침 |
| 같은 파일 421·429행 | 3번. 태그 `Badge`에 `rounded-sm`. 4번. 버튼 줄에 `mt-auto` |
| `src/app/globals.css` | 2번. `--text-card-title: 1rem`, `--text-card-title--line-height: 1.375rem` |
| `src/widgets/post/post-list/ui/PostCardSkeleton.tsx` | 1·2번. 로딩 자리도 같은 여백과 제목 높이로 |
| `src/widgets/post/post-card/config/post-card-grid.const.ts` | `minColumnWidth`를 다시 잰 값으로. `rowHeightEstimate`는 같은 데이터로 앞뒤 높이 차이를 재서 그만큼 뺀다. 주석의 측정 근거도 고침 |
| `src/widgets/comment/my-comment-list/ui/MyCommentCard.tsx`, `MyCommentCardSkeleton.tsx` | 6번. `p-3` → `p-4`, 숨김 띠 `-mx-4 -mt-4` |
| `src/features/appeal/create/ui/HiddenBand.tsx` | 6번. `px-3` → `px-4`. 쓰는 곳은 위 두 카드뿐이다 |
| `packages/ui/tokens/components/filter-chip.tokens.json` | 5번. `border-width`를 `variant.inactive`에서 `base`로 옮기고 설명을 고친 뒤 `pnpm tokens`로 생성물 갱신 |
| `packages/ui/src/elements/FilterChip.tsx` | 5번. `border-transparent`를 공통 클래스로 옮기고 주석을 고침. 스토리는 모양이 맞는지 확인 |
| `.changeset/<이름>.md` (신규) | `@baechan/ui` `patch` |
| `e2e/post-card-shape.spec.ts`, `e2e/post-card-shape.mobile.spec.ts` (신규) | 아래 "검증 방법" 2의 항목 |
| `docs/DESIGN-SYSTEM.md` | 2207행의 12px 통일이 16px로 바뀐 것과 폴더 카드를 남긴 이유, 앱에서 덮은 제목 크기, 칩 테두리 |
| `docs/POST.md`(186·998·1000행), `.claude/skills/design-tokens/SKILL.md` | 최소 폭·행 높이 값. `text-card-title`은 이 앱에서 16px이고 토큰 표의 14px은 패키지 값이라는 것 |
| `CHANGELOG.md`, `docs/plans/2026-12-31-post-card-shape.md` (신규) | `[Unreleased]` 항목, 이 계획의 사본. `pnpm docs:index`로 색인을 다시 만든다 |

## 영향 범위

- 화면: 피드, 북마크 글 목록, 글 화면(같은 카드라 여백과 태그 모양이 함께 바뀐다), 내 댓글, 필터 칩
- 숨긴 글과 숨긴 댓글의 띠·안내
- 스크롤: 카드가 낮아져 행 높이 추정값과 뒤로 가기 때의 스크롤 자리에 닿는다. 기존 e2e로 확인한다
- 바뀌지 않는 것: API, 카드를 누르는 영역, 컴퓨터 제목 크기, 글 화면 제목, 카테고리 칩, 범위 칩 색, 폴더 카드, 공용 `Card`·`Badge` 부품
- 열려 있는 PR #918(창 겹치기)과는 `CHANGELOG.md`와 계획 색인만 겹친다. 나중에 병합하는 쪽이 rebase한다

## 검증 방법

1. `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, `pnpm build:example`
2. 새 e2e(가짜 API)
   - 카드 테두리에서 작성자 줄·버튼 줄·제목까지의 거리가 사방 16px이다(폰·컴퓨터)
   - 카드 제목이 폰 16px/22px, 컴퓨터 18px이고 두께는 700이다
   - 태그 모서리가 6px이고 카테고리 칩은 알약 그대로다
   - 같은 줄의 짧은 카드와 긴 카드의 버튼 줄 아래쪽 위치가 같다
   - 필터 칩을 켜고 꺼도 칩의 폭과 옆 칩의 위치가 같다
   - 숨긴 글의 띠가 카드 맨 위에 빈틈없이 붙는다
3. 닿은 기존 e2e: 카드 버튼 줄(`post-card-footer-layout`, `bookmark-card-footer-layout`), 스크롤 복원, `virtualizer-scroll-adjust`, `hidden-content`, `my-comments`, `post-card-click-area`, `post-memo`, `touch-targets`, `page-a11y`
4. 시안을 찍은 조건 그대로 고친 화면을 찍어 시안과 나란히 보여 준다. 밝은·어두운 테마, 폰·컴퓨터. 칩을 켜고 끄는 것은 녹화한다
5. `plan-verifier`로 계획과 대조한 뒤 PR을 연다. 병합은 사용자 승인을 받고, 병합 뒤 배포 성공을 확인한다

**완료 조건**: Context 표의 "고친 뒤" 여섯 줄이 새 e2e나 화면으로 확인되고, PR CI의 `check`·`e2e`가 통과한다. 800px 2열과 1280px 3열이
유지된다. 병합 뒤에는 그 커밋의 배포가 성공한다.

**멈추고 묻는 조건**: 다시 잰 최소 폭이 300px을 넘거나, 800·1024·1200·1280px 가운데 하나라도 열 수가 지금과 달라지면 고치기 전에 묻는다.

## 남은 것

- 북마크 글 목록을 한 줄 목록으로 바꾸는 계획. 이 PR이 병합된 뒤 세운다.
