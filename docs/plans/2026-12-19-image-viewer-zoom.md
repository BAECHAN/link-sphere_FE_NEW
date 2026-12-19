# 이미지 확대 창: 창 안에서 확대·이동하고, 열려 있는 동안 맨 위로 버튼 숨기기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #771 · 2026-12-19 대조 · 이탈 3 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(구현 중 발견, 승인됨): 맨 위로 버튼을 빼지(`showBackToTopButton` false) 않고 감쌈에 `hidden`을 붙여 숨긴다 — 빼면 창을 닫은 뒤 스크롤하기 전까지 버튼이 다시 나오지 않았다
- 이탈(계획의 사실 오류, 승인됨): 맨 위로 버튼 e2e를 모바일 내 댓글 화면 대신 데스크톱 글 상세에서 본다 — 이미지 창은 글 상세에서만 열리고 내 댓글 화면은 이미지 개수만 보여 준다(판단 항목의 "내 댓글 화면에서 비치던 것"도 같은 오류)
- 이탈(절차): 모바일 e2e가 에뮬레이터의 `cancelable` 한계와 무관한지는 확인하지 못했다. 에뮬레이터는 스크롤 잠금의 막힘을 재현하지 못하므로, 한 손가락 이동 e2e는 라이브러리가 옮기는지만 본다. 실기기 동작은 배포 뒤 확인 이슈로 본다
- 미구현 → 보완함: 데스크톱 e2e "창을 열면 일반 휠이 페이지를 움직이지 않는다"
- 계획에 없던 변경(필수): 창을 화면 전체로 키우자 밀린 닫기·넘기기 버튼과 순서 표시를 5vw·5vh 보정으로 제자리에 둠
- 계획에 없던 변경(승인됨): 터치가 주 입력인 기기에서 마우스 왼쪽 끌기 이동을 끔 — 두 번 탭 확대가 호환용 mousedown에 끊겨 1.06배에서 멈췄다. 한계는 부품 문서에 적음
- 계획에 없던 변경(보강): e2e 공용 준비 파일, 계획 밖 e2e(두 손가락 확대, 모바일 탭·바탕 탭, 더블클릭 왕복), 맨 위로 버튼 숨김 단위 테스트
- 계획에 없던 변경(보강): 문서 동기화 — `docs/COMMENT.md` 맨 위로 버튼 조건·코드 지도·검증 결과, 부품 JSDoc, 부품 문서의 두 번 탭 0.2초 한계

<!-- plan-result:end -->

> 이미지 확대 창(`ImageViewer`)이 브라우저의 화면 전체 확대 대신 이미지만 확대·이동하게 하고, 창이 열려 있는 동안 맨 위로 버튼(`BackToTopButton`)을 숨긴다.

## Context

사용자가 2026-12-19에 모바일(안드로이드, 네이버 앱, 글 상세의 댓글 이미지)에서 두 가지를 알렸다.
1. 이미지 창 위로 맨 위로 버튼이 보인다.
2. 두 손가락으로 확대·축소는 되는데, 확대한 뒤 엄지 하나로 끌어 옮기면 움직이지 않는다.

### 근본 원인(2번): 소스로 확인

```mermaid
flowchart LR
  A[이미지 창 열림] --> B[Radix Dialog 오버레이의 RemoveScroll<br/>allowPinchZoom: true]
  B -->|두 손가락 / ctrl+휠| C[통과 → 브라우저가 화면 전체를 확대]
  B -->|한 손가락 / 일반 휠| D[preventDefault → 이동 안 됨]
```

- `packages/ui/node_modules/@radix-ui/react-dialog`(1.3.5) `dist/index.mjs:146`: `allowPinchZoom: true`
- `react-remove-scroll` 2.7.2 `dist/es2015/SideEffect.js:41-42`: 손가락 2개와 ctrl+휠은 통과시킨다. `:59-61`: 손가락 아래 요소가 그 방향으로 스크롤할 수 없으면 막는다.
- 실측(공개 Storybook `ImageViewer` 스토리, Playwright Chromium 1280×800): 창이 닫혀 있으면 휠 10번 중 0번 막혔고, 열려 있으면 **10번 모두 막혔다**. 데스크톱 트랙패드로 확대한 뒤 두 손가락으로 옮기는 동작도 같은 이유로 막힌다.
- 모바일 에뮬레이션은 터치 이동이 `cancelable: false`로 들어와 막는 코드가 작동하지 않았다. 그래서 증거로 쓰지 않았다(실기기 동작은 소스와 사용자 관찰로 판단했다).

### 1번: 원인 미확정

- 글 상세에서는 폭 768px 미만이면 버튼을 숨긴다(`src/app/layouts/app-layout/AppLayout.tsx:78`, e2e `scroll-to-top-detail.mobile.spec.ts`). 그런데도 네이버 앱(안드로이드 WebView)에서 우리 버튼이 보였다.
- 가설(재 보지 못함): WebView에서 화면 전체를 확대하면 폭 판정이 바뀐다.
- 그래서 원인과 상관없이 창이 열려 있는 동안에는 버튼을 숨긴다. 2번을 고치면 화면 전체 확대도 막히므로, 가설이 맞다면 원인도 함께 사라진다.

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 확대 방식 | 창 안에서 이미지만 확대·이동(사용자 선택 A) | 기각 B(확대 상태에서만 한 손가락 이동 허용): 화면 전체가 확대돼 닫기·넘기기 버튼이 밖으로 밀리고, 잠금을 풀면 배경이 스크롤될 위험이 있다. 기각 C: 1번만 고치기 |
| 이미지 한 번 탭 | **창을 닫지 않는다.** 닫기는 이미지 밖 배경 탭, 닫기 버튼, Esc, 뒤로가기로만 한다(사용자 "업계표준대로") | PhotoSwipe 5.4.4의 터치 탭 기본값은 `toggle-controls`(닫지 않음, [문서](https://photoswipe.com/click-and-tap-actions/)). yet-another-react-lightbox 문서에는 이미지 클릭으로 닫는 기본 동작이 없다([문서](https://yet-another-react-lightbox.com/documentation)). Fancybox Panzoom `clickAction` 기본값은 `ToggleFull`([문서](https://fancyapps.com/panzoom/api/options/)). 컨트롤 숨기기는 요청 밖이라 넣지 않는다 |
| 두 번 탭·더블클릭 | 확대(2배)와 원래 크기를 오간다 | PhotoSwipe `doubleTapAction` 기본값 `zoom`. yet-another-react-lightbox는 더블탭·더블클릭으로 확대 |
| 데스크톱 확대 | ctrl+휠·트랙패드 핀치로 확대한다. 확대한 뒤에는 휠·두 손가락 스크롤·끌기로 옮긴다. 휠만으로는 확대하지 않는다(사용자 "업계표준대로") | PhotoSwipe는 _"기본으로 ctrl-휠로 확대한다"_ (번역, [옵션](https://photoswipe.com/options/)). yet-another-react-lightbox는 `scrollToZoom: false`가 기본이고 휠·끌기는 이동이다([zoom 플러그인](https://yet-another-react-lightbox.com/plugins/zoom)). 기각: 휠로 바로 확대(Fancybox Panzoom `wheelAction: Zoom`). 세 곳 중 한 곳만 그렇게 한다 |
| 최대 배율 | 4배 | Fancybox Panzoom `maxScale` 기본값 4. yet-another-react-lightbox는 8이지만 원본 화소 비율 1에서 멈춘다 |
| 확대 라이브러리 | `react-zoom-pan-pinch` 4.4.0을 `@baechan/ui`의 `dependencies`에 더한다 | MIT, 런타임 의존성 없음, 2026-11-19 갱신(npm). 필요한 옵션이 타입 정의에 있다: `wheel.activationKeys`, `trackPadPanning`, `doubleClick.mode: "toggle"`, `maxScale`. 기각: 직접 구현(핀치·관성·경계 처리를 새로 짜야 함), 창 전체를 yet-another-react-lightbox로 교체(창·뒤로가기 배선까지 바뀌어 범위가 넘친다) |
| 맨 위로 버튼 | 이미지 창이 열려 있는 동안 숨긴다 | 원인을 확정하지 못해도 증상을 확실히 없앤다. 내 댓글 화면에서 어두운 배경 너머로 버튼이 비치던 것도 함께 사라진다 |
| 실기기 확인 | 배포 뒤 확인 이슈(라벨 `manual-check`)를 단계 2개로 연다(사용자 선택) | 네이버 앱 WebView는 제가 잴 수 없다 |

## 세부 계획

| 위치 | 변경 내용 |
|---|---|
| `packages/ui/package.json` | `dependencies`에 `react-zoom-pan-pinch` 추가, `pnpm install` |
| `packages/ui/src/elements/dialog/image-viewer/ImageViewer.tsx` | `<img>`를 `TransformWrapper`/`TransformComponent`로 감싼다. 옵션은 `minScale` 1, `maxScale` 4, `doubleClick` toggle(2배), `wheel.activationKeys` Control(트랙패드 핀치는 ctrl+휠로 들어온다), 확대 상태의 휠·트랙패드 이동, 배율 1에서는 이동 없음(경계 고정). 이미지가 바뀌면 배율을 처음으로 되돌린다(`key={image.src}`). 이미지 영역의 클릭은 창 닫기로 번지지 않게 막는다. `DialogContent`를 화면 전체 크기로 바꾸고 `touch-none`을 붙여 브라우저의 화면 전체 확대를 막는다(보이는 크기는 지금과 같다). 속성(`ImageViewerProps`)은 바꾸지 않는다 |
| 같은 폴더 `ImageViewer.test.tsx` | "이미지를 클릭해도 `onClose`가 안 불린다", "배경 클릭은 `onClose`를 부른다" 추가. 먼저 실패를 확인한다 |
| 같은 폴더 `ImageViewer.stories.tsx`·`ImageViewer.mdx` | 확대·이동 조작법(터치·마우스·트랙패드)을 부품 문서에 적고, 스토리 설명을 갱신한다 |
| `src/app/layouts/app-layout/AppLayout.tsx:27` | `useBackClosableOverlay('imageViewerOpen').isOpen`이면 `showBackToTopButton`을 false로 둔다 |
| e2e `image-viewer-zoom.spec.ts`·`.mobile.spec.ts`(신규) | 데스크톱: 창을 열면 일반 휠이 페이지를 움직이지 않는다. ctrl+휠로 이미지가 확대된다(`transform` 배율 > 1). 확대 뒤 끌면 위치가 바뀐다. 이미지 클릭으로 닫히지 않는다. 모바일: 내 댓글 화면을 300px 넘게 내린 뒤 창을 열면 맨 위로 버튼이 없다. 두 번 탭하면 확대된다. 확대 뒤 한 손가락으로 끌면 이미지가 움직인다(라이브러리의 포인터 처리라 에뮬레이터의 `cancelable` 한계와 무관한지 함께 확인) |
| `.changeset/*.md`(신규) | `@baechan/ui` minor: 이미지 창 안 확대·이동, 이미지 탭으로 닫히지 않음 |
| `CHANGELOG.md` `[Unreleased]` | 사용자 체감 변경 항목(`changelog-release` skill 형식) |
| `docs/COMMENT.md` | 댓글 이미지 창 동작 서술이 있으면 그 절에 확대·닫기 방식을 반영한다 |
| `docs/plans/2026-12-19-image-viewer-zoom.md`(신규) | 이 계획 사본. `pnpm docs:index`로 색인 재생성 |

## 영향 범위

- `ImageViewer`를 쓰는 곳은 `GlobalImageViewer.tsx` 하나다(구현 전에 `pnpm graph:focus`로 확인한다). 이미지 창은 댓글 첨부 이미지(`MarkdownContent.tsx:172`)에서만 열린다. 글 상세·내 댓글·댓글 작성 미리보기가 여기에 해당한다.
- 사용자 체감 변경
  - 이미지를 탭해도 닫히지 않는다.
  - 화면 전체 확대 대신 이미지만 확대된다.
  - 창이 열려 있는 동안 맨 위로 버튼이 없다.
- 공개 npm 패키지 `@baechan/ui`에 런타임 의존성이 하나 생긴다. 속성은 바뀌지 않는다.
- 바꾸면 안 되는 것
  - 이전·다음 버튼과 화살표 키
  - Esc·뒤로가기로 닫기
  - 닫은 뒤 초점이 돌아가는 동작(`dialog-return-focus.spec.ts`)
  - 뒤로가기 오버레이 동작(`back-closable-overlay.cases.ts`)
  - 비율 고정(`MIN/MAX_ASPECT_RATIO`)

## 검증 방법

- 단위 테스트를 먼저 쓰고 실패 출력을 남긴다.
- `pnpm type-check`, `pnpm test`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, `pnpm build:example`을 돌린다.
- 위 e2e를 새로 돌리고, 기존 `dialog-return-focus`·`back-closable-overlay`·`scroll-to-top-detail*` e2e도 함께 돌린다.
- `browser-verification` skill로 모바일·데스크톱 녹화를 남긴다(두 번 탭 확대 → 끌어 이동 → 배경 탭으로 닫기).
- PR CI를 확인한 뒤 병합하고 배포 워크플로 success를 확인한다.
- 그다음 확인 이슈를 연다. 단계: ① 네이버 앱 글 상세에서 댓글 이미지를 열고 확대한 뒤 한 손가락으로 옮겨진다 ② 그동안 맨 위로 버튼이 보이지 않는다.

## 남은 것

- 1번의 실제 원인(네이버 WebView의 폭 판정)은 확정하지 못한다. 확인 이슈에서 버튼이 여전히 보이면 새 이슈에서 따로 조사한다.
