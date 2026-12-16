# 1.0.0 전에 공용 부품의 이름·모양·접근성 문제를 고친다

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #744 · #746 · 2026-12-16 대조 · 이탈 1 · 미구현 0 — PR A(이름·타입·모양)는 #744, PR B(접근성)는 #746. 판정 근거(파일:줄)는 각 PR 본문 "계획 대비 구현"

**PR A (#744)**

- 계획에 없던 변경(보강): 문서 동기화 — `docs/DESIGN-SYSTEM.md`에 체크박스의 일부만 고른 상태와 없앤 단축키 표시를 적고, 원칙 문서의 문구·보조 모듈 수와 계약 표 설명을 맞춤
- 계획에 없던 변경(보강): `PasswordInput` 문서에서 빈 속성 표를 빼고 글로 대신함

**PR B (#746)**

- 이탈(기술 제약): 메뉴 항목으로 연 창이 돌아갈 ⋮ 버튼을, 메뉴가 초점을 돌려주려 한 곳을 지켜보는 대신 창이 열릴 때 메뉴의 `aria-labelledby`를 따라가 찾음. 이 앱의 메뉴는 뒤 화면을 잠그지 않는 방식(`modal=false`)이라 창이 초점을 가져가면 Radix가 버튼으로 돌려주지 않는다. 돌아가는 버튼은 계획과 같다
- 계획에 없던 변경(필수): 훅 파일 이름 린트 규칙을 패키지에도 적용함 — 새 훅의 테스트 파일이 컴포넌트 이름 규칙에 걸림
- 계획에 없던 변경(필수): 폼 이름표의 id를 만드는 함수를 더함 — 체크박스 묶음이 이름표를 자기 이름으로 가리키는 데 필요함
- 계획에 없던 변경(보강): 테스트 환경에 `ResizeObserver` 빈 구현을 두고, 로그인 창·맨 위로 버튼·글을 쓰다 뜬 확인창의 e2e와 하위 메뉴 테스트를 더함
- 계획에 없던 변경(보강): 문서 동기화 — 원칙 문서의 계약 표 수와 보조 훅, `docs/FE-ARCHITECTURE.md`의 체크박스 설명, `SheetDialogContent`·`GlobalAlertDialogs` 문서

<!-- plan-result:end -->

> 문서를 쓰며 찾은 문제 가운데 2026-12-16에 고치기로 한 것을 모두 고친다. PR 2개로 나눈다. 하나는 이름·타입·모양, 하나는 접근성이다. 둘이 병합되면 4단계의 마지막인 1.0.0 PR로 간다.

## Context

- **왜 지금인가**: 1.0.0부터는 부품의 이름이나 모양을 바꾸려면 주 버전을 올려야 한다. 지금(`0.1.1`)이 싸게 바꿀 수 있는 마지막 때다.
- **어디서 나왔나**: 부품 문서 54장을 쓰며 찾아 [로드맵](../DESIGN-SYSTEM-ROADMAP.md) §5 "4단계 PR 3에서 모아 물을 것"에 적었고, 네 묶음 모두 고치는 쪽으로 사용자가 정했다.
- **끝 상태**: 그 목록에서 고치기로 한 항목이 모두 고쳐지고, 부품 문서가 고친 동작과 맞는다.
- **처음 나오는 말**
  - **초점**(포커스): 키보드 입력을 받는 자리. 초점이 사라지면 키보드나 화면 읽기 프로그램을 쓰는 사람은 화면 맨 앞부터 다시 찾아가야 한다.
  - **트리거**: 창을 여는 버튼. 부품 라이브러리 Radix가 이 이름을 쓴다.

**창을 닫으면 초점이 사라지는 이유** (설치본 `@radix-ui/react-dialog` 1.3.1 `dist/index.mjs:174-177`)

```mermaid
flowchart TD
  A["창이 닫힌다"] --> B{"지금: 창을 DialogTrigger로 열었나"}
  B -->|"예"| C["트리거로 돌아간다"]
  B -->|"아니오<br/>(이 앱의 창 4종 모두)"| D["초점이 사라진다"]
  A --> E{"고친 뒤: 열기 직전에<br/>초점이 있던 곳이 남아 있나"}
  E -->|"남아 있음"| F["그곳으로 돌아간다"]
  E -->|"⋮ 메뉴 항목이라 사라짐"| G["메뉴를 연 ⋮ 버튼으로 돌아간다"]
  E -->|"글이 삭제돼 없음"| H["지금과 같다"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 고칠 범위 | 이름·타입 6가지, 검색 단축키 없애기, 접근성 전부, 체크박스 가로줄 (12-16 사용자) | `ActionButton`의 좌우 여백, `openAlert`를 Esc로 닫을 때의 동작, 레이아웃 최대 폭, `FilterChip`의 `activeClassName`, `AlertDialog`의 조각 노출은 그대로 둔다 |
| PR 나누기 | A: 이름·타입·모양, B: 접근성 | A는 앱에서 보이는 변화가 거의 없고 B는 초점 동작이 바뀐다. 문제가 생겼을 때 B만 되돌릴 수 있다. 기각: 한 PR(되돌리면 이름까지 되돌아간다) |
| 초점 복귀를 적용할 창 | `Dialog`·`AlertDialog`의 뿌리에서 고쳐 모든 창에 적용 (12-16 사용자) | 확인창·이미지 크게 보기와 같은 원인이 폴더 고르기 창과 로그인 창에도 있다. 기각: 두 부품에서만 고치기(같은 문제가 남고 새 창마다 다시 생긴다) |
| 폰에서 입력칸으로 돌아가기 | 컴퓨터와 같이 입력칸으로 돌아간다 (12-16 사용자) | 글을 쓰다 뜬 "나갈까요?" 창을 취소하면 쓰던 칸으로 돌아가 바로 이어 쓴다. 폰에서는 화면 키보드가 다시 올라올 수 있다(추측, 실기기에서 재지 않음). 기각: 폰에서는 빼기(칸을 다시 눌러야 하고 기기를 가리는 조건이 는다) |
| 돌아갈 곳을 찾는 법 | 열릴 때의 초점을 기억하고, 닫을 때 그 요소가 없으면 창이 열린 동안 메뉴가 초점을 돌려주려 한 버튼을 쓴다 | 모바일 메뉴의 방식(`Sidebar.tsx:203-220`)을 따른다. 새 화면이 이미 초점을 가져갔으면 뺏지 않는 조건도 같다 |
| 이미지 크게 보기의 첫 장·끝 장 | 다음·이전 버튼이 꺼지면 반대쪽 버튼으로 초점을 옮긴다 | 문서를 쓰며 실측한 같은 종류의 문제다. 앞선 질문에는 없던 항목이라 여기서 밝힌다 |
| 토스트 문구 | 새 문구는 "알림" 하나. 닫기는 이미 있는 "닫기"를 쓴다 | 앞서 문구 2개가 는다고 말했는데 1개로 충분하다 |
| `useKeydown` | 패키지에서 빼 앱의 `src/shared/hooks/`로 옮긴다 | 단축키를 없애면 앱의 헤더 검색만 쓴다. 기각: 패키지에 남기기(아무 부품도 안 쓰는 파일이 남는다) |
| 체크박스 "일부만 고름" | 켜짐과 같은 바탕에 흰 가로줄 (12-16 사용자) | [당근](https://seed-design.io/llms/components/checkbox.txt)도 켜짐·꺼짐·중간을 따로 둔다. 가로줄 모양은 우리 판단이고 토스의 규격은 확인하지 못했다 |
| 버전 | 두 PR 모두 changeset `minor` | 1.0.0 전이라 깨지는 변경도 `minor`로 올린다. 패키지는 1.0.0 때 한 번에 게시된다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 초점이 사라지는 창은 2종이 아니라 4종이다 | 창 부품 뿌리에서 고친다 |
| 토스트 이름을 문구 묶음에서 읽으면 `Toaster`가 `UiTextsProvider` 안에 있어야 한다(밖이면 오류) | 이 앱과 예제 앱은 이미 안에 있다. 부품 문서의 쓰는 법에 적는다 |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| 창을 닫을 때 화면이 튀거나, 새 화면의 초점을 뺏는다 | 스크롤 없이 초점만 옮기고, 초점이 창 안이나 빈 곳에 남았을 때만 옮긴다. e2e로 이탈 취소, 삭제 취소, 이름 바꾸기를 본다 |
| `FormCheckbox`의 오류 때 빨간 테두리가 새로 보인다 | 전후 화면을 나란히 보여드리고 PR에 올린다 |
| 이미지 업로드 작업이 댓글 폼을 함께 고친다 | 지금 열린 PR은 없다. PR B를 시작할 때 다시 보고, 있으면 나중 쪽이 맞춘다 |

## 세부 계획

### PR A — 이름·타입·모양

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/src/elements/KebabMenu.tsx` | `className`은 버튼에, 메뉴는 새 `contentClassName`에. `triggerClassName`을 없앤다 |
| `PostCard.tsx`, `MobileFolderList.tsx`, `FolderSidebar.tsx`, `CommentItem.tsx` | `triggerClassName` → `className` |
| `packages/ui/src/atoms/button.tsx`, `badge.tsx`, `featured-icon.tsx` | `variant`·`size` 타입에서 `null`을 뺀다 |
| `packages/ui/src/atoms/dropdown-menu.tsx` | `DropdownMenuItem`의 `variant`는 `default`·`destructive`만 |
| `packages/ui/src/elements/PasswordInput.tsx` | `onClear`·`hasValue`를 받지 않는다 |
| `packages/ui/src/elements/SearchInput.tsx` | `shortcut`·`kbdVariant`와 단축키 표시를 없앤다 |
| `packages/ui/src/lib/hooks/useKeydown.ts`와 테스트 → `src/shared/hooks/` | 옮기고 `NavbarSearch.tsx`의 import를 고친다 |
| `packages/ui/src/layouts/AuthLayout.tsx`, `ErrorLayout.tsx` | 읽히지 않는 이름표를 지운다 |
| `packages/ui/src/texts/ui-texts.ts`, `ko-ui-texts.ts`, `src/app/providers/UiTextsProvider.tsx`, `src/shared/config/texts.ts` | 레이아웃 문구 5개를 빼고 토스트 영역 이름 1개를 더한다 |
| `packages/ui/src/atoms/sonner.tsx` | 토스트 영역과 닫기 버튼의 이름을 문구 묶음에서 읽는다 |
| `packages/ui/tokens/components/checkbox.tokens.json`(다크 포함), `packages/ui/scripts/build-tokens.js`의 `STATE_PREFIXES` | 중간 상태의 바탕·테두리·글자색. `pnpm tokens`로 생성물과 `docs/DESIGN-TOKENS.md`를 다시 만든다 |
| `packages/ui/src/atoms/checkbox.tsx` | 중간 상태에 가로줄 아이콘 |
| 위 부품의 `.mdx`·`.stories.tsx`, `packages/ui/src/ApiContract.test.tsx` | 바뀐 속성과 약속 표, 중간 상태 스토리 |
| `e2e/signup-unsaved-changes.spec.ts`, `e2e/bookmark-folder-dialog.spec.ts` | 토스트의 영어 이름 3곳을 새 한국어 이름으로 |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.3·§5, `docs/DESIGN-SYSTEM-ROADMAP.md` §5 | 부품 표, 묻기로 한 목록의 결정 |
| `.changeset/*.md`, `CHANGELOG.md` | 패키지와 앱의 변경 기록 |
| `docs/plans/2026-12-16-design-system-fixes-before-1-0.md` (신규), `docs/PLANS-INDEX.md` | 이 계획의 사본, `pnpm docs:index` |

### PR B — 접근성

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/src/lib/hooks/useReturnFocus.ts` (신규)와 테스트 | 열릴 때의 초점을 기억하고 닫힐 때 돌려준다 |
| `packages/ui/src/atoms/dialog.tsx`의 `DialogContentPanel`, `alert-dialog.tsx`의 `AlertDialogContentPanel` | 위 훅을 쓴다. 쓰는 쪽이 `onCloseAutoFocus`로 직접 정하면 그쪽이 이긴다 |
| `alert-dialog.tsx` | 닫기 버튼이 없으면 창 안의 첫 버튼으로 초점 |
| `packages/ui/src/elements/dialog/image-viewer/ImageViewer.tsx` | 첫 장·끝 장에서 반대쪽 버튼으로 초점 |
| `packages/ui/src/elements/ImageAttachmentPreviews.tsx` | 하나를 빼면 같은 자리(마지막이었으면 그 앞)의 빼기 버튼으로 초점 |
| `packages/ui/src/elements/ImageAttachmentButton.tsx`, `CommentForm.tsx`, `CommentEditForm.tsx` | 버튼이 `ref`를 받고, 마지막 이미지를 빼면 앱이 첨부 버튼으로 초점을 옮긴다 |
| `packages/ui/src/elements/BackToTopButton.tsx` | 누르면 초점을 페이지 맨 앞으로. 다음 Tab이 첫 요소로 간다 |
| `packages/ui/src/elements/form/FormCheckbox.tsx` | 안내·오류 글을 체크박스와 잇고, 검증에 걸리면 초점을 준다. `form-field-message.ts`의 함수를 그대로 쓴다 |
| `packages/ui/src/elements/form/FormCheckboxGroup.tsx`, `FormField.tsx` | 선택지 칸을 이름 있는 묶음(`role="group"`)으로 만들고 오류 글과 잇는다. 검증에 걸리면 첫 체크박스로 초점 |
| `packages/ui/src/atoms/link-thumbnail.tsx` | 이미지를 못 받으면 그 자리에 대체 글을 남긴다 |
| `packages/ui/src/atoms/dropdown-menu.tsx` 3곳 | `inset={false}`면 들여 쓰지 않는다 |
| `e2e/` 새 스펙 | 확인창(버튼으로 연 것과 ⋮ 메뉴로 연 것), 폴더 고르기, 이미지 크게 보기를 닫은 뒤의 초점 |
| 위 부품의 `.mdx`·`.stories.tsx`·테스트, `ApiContract.test.tsx` | 문서의 접근성 절에서 "직접 해야 하는 것"이 "되는 것"으로 바뀐다 |
| `docs/DESIGN-SYSTEM-ROADMAP.md`, `.changeset/*.md`, `CHANGELOG.md`, 이 계획의 결과 블록과 색인 | 고친 것 표시, 변경 기록 |

## 영향 범위

- **앱에서 눈에 보이는 것**: 체크박스 검증 실패 때 빨간 테두리. 중간 상태 체크박스는 이 앱에서 쓰지 않는다.
- **앱에서 키보드·화면 읽기 프로그램으로 느끼는 것**: 창을 닫거나 이미지를 빼거나 "맨 위로"를 누른 뒤의 초점, 토스트와 체크박스 묶음을 읽는 이름.
- **설치해 쓰는 쪽**: `KebabMenu`의 `triggerClassName`과 `className`의 뜻, `SearchInput`의 `shortcut`, 레이아웃 문구 5개, `lib/hooks/useKeydown` 경로가 깨지는 변경이다. 문구 묶음을 직접 적은 쪽은 토스트 이름을 더해야 한다.
- **서버와 배포 순서**: 바뀌는 데이터가 없어 상관없다.

## 검증 방법

**완료 조건**

1. 위 두 표의 동작 수정마다 고치기 전 코드에서 실패하고 고친 뒤 통과하는 테스트가 있다. 실패 출력을 PR에 남긴다. 타입만 좁힌 것은 `null`과 없앤 값을 넘긴 코드가 `pnpm type-check`에서 막히는 출력으로 대신한다.
2. 실제 앱에서 창 4종을 키보드로 열고 닫아 초점이 연 곳으로 돌아오는 것을 녹화로 보여드린다.
3. 두 PR의 CI와 병합 뒤 앱·Storybook 배포가 성공한다.

**PR마다**

- `pnpm check`, `pnpm test`, `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`, `pnpm build:example`, `pnpm check:changeset`, 관련 e2e, plan-verifier 대조
- PR A는 앱 빌드의 CSS 전후를 비교해 체크박스와 지운 단축키 표시 말고 달라진 것이 없는지 본다
- 체크박스 중간 상태와 오류 상태를 밝은 테마와 다크에서 화면으로 확인한다

**바꾸면 안 되는 것**: 확인창의 첫 초점(취소 버튼), 열린 직후의 클릭을 무시하는 동작, 바깥을 눌러 닫는 규칙, 헤더 검색의 `/` 단축키, 여기 적지 않은 기존 테스트의 기대값.

**기대값을 고치는 기존 테스트**: 토스트 영어 이름을 찾는 e2e 3곳, 약속 표의 `KebabMenu`·`ImageAttachmentButton` 줄, 없앤 단축키와 문구를 보던 단언. 요구가 바뀐 것이라 PR에 따로 적는다.

## 남은 것

- 글이나 댓글을 삭제해 원래 버튼이 사라지면 초점이 돌아갈 곳이 없다. 다음 글로 옮길지 목록 제목으로 옮길지는 화면마다 정해야 해서 이번에 하지 않는다.
- Safari는 마우스로 버튼을 눌러도 초점을 주지 않는다고 알려져 있어, 마우스로 연 창은 지금과 같을 수 있다. 키보드로 열면 돌아온다.
- 문서 검사가 빠진 `import`를 못 잡는 문제는 5단계(검사)에서 다룬다.
- 다음은 4단계의 마지막 PR(공개 경로 좁히기, `Ready` 상태, 1.0.0)이다.
