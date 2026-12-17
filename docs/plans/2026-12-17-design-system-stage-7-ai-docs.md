# 디자인 시스템 7단계: AI가 읽을 부품 문서를 패키지에 넣는다

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #761 · 2026-12-17 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(사용자 승인): 예제에서 테스트 코드(`play`)를 뺄 때 기존 함수 `removePlay`를 다시 쓰지 않았다. 스토리에서 속성·화면·바깥 틀만 읽어 `play`가 처음부터 들어오지 않는다. 만든 글은 같다
- 계획에 없던 변경(필수): 예제 코드에 스토리 하나에 두른 바깥 틀은 싣고, 스토리 파일 전체에 두른 틀은 싣지 않는다. 그래서 폼 부품과 툴팁 예제에는 `FormProvider`·`TooltipProvider`가 없고, 감싸야 한다는 것은 목차와 각 문서의 글이 알린다
- 계획에 없던 변경(필수): 미리보기에 쓰는 스토리의 `render`는 화면을 바로 돌려주는 화살표 함수여야 한다. 다른 모양은 코드로 옮길 수 없어 실패시킨다
- 계획에 없던 변경(필수): 글을 만드는 스크립트만 바뀌어도 Storybook 배포가 돈다. 없으면 공개 주소의 글이 옛것으로 남는다
- 계획에 없던 변경(보강): 포장본 검사가 목차뿐 아니라 모든 글 안의 링크도 본다. 목차에는 가져오는 경로 읽는 법, 토큰 클래스 안내, 예제 코드와 "미리보기"의 뜻을 더 적었다
- 계획에 없던 변경(보강): 문서 동기화 — 로드맵·원칙 문서·`docs/FE-ARCHITECTURE.md`의 마지막 검토, 예제 앱 CI 조건, 로드맵에 문서 MCP와 skill을 하지 않은 이유

<!-- plan-result:end -->

> 이미 있는 부품 문서 54장을 빌드할 때 AI가 읽기 쉬운 글로 바꿔 `@baechan/ui` 안에 넣고, 같은 글을 공개 주소에도 올린다. README에는 프로젝트의 AI 안내문에 붙여 넣을 문구를 적는다. PR 하나로 하고 1.1.0으로 낸다.

## Context

- **왜 하나**: 다른 프로젝트에서 AI가 화면을 만들 때 이 패키지에 어떤 부품이 있는지 모르면 같은 부품을 새로 만든다([로드맵 §3.10](../DESIGN-SYSTEM-ROADMAP.md#310-ai-연동)).
- **지금**: npm에서 받은 1.0.1에는 README, 타입(속성 설명 포함), 코드가 있다. 부품 목록, 언제 쓰는지, 예제, 접근성 안내는 없다. 공개 Storybook에만 있고 그곳은 화면으로 그려지는 문서다.
- **끝 상태**: 패키지를 설치하면 `node_modules/@baechan/ui/dist/docs/llms.txt`에서 부품을 찾고, 링크를 따라 그 부품의 문서를 읽을 수 있다.
- **처음 나오는 말**
  - **`llms.txt`**: AI가 읽는 목차 파일. 제목, 짧은 소개, 문서 링크와 한 줄 설명을 정해진 순서로 적는다([규격](https://llmstxt.org/)).
  - **`AGENTS.md`**: AI가 작업을 시작할 때 읽는 프로젝트 안내문. Claude Code는 `CLAUDE.md`를 읽는다.

```mermaid
flowchart LR
  A["부품 문서 .mdx<br/>스토리 .stories.tsx<br/>속성 설명 주석"] --> B["scripts/generate-ui-docs.js<br/>(신규)"]
  B --> C["packages/ui/dist/docs<br/>llms.txt와 부품별 .md"]
  B --> D["공개 주소 /ui/<br/>같은 파일"]
  C --> E["npm 1.1.0"]
  F["쓰는 프로젝트의 AGENTS.md<br/>README의 문구를 붙여 넣음"] --> E
  A --> G["공개 Storybook<br/>지금과 같음"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 문서를 둘 곳 | 패키지 안과 공개 주소 둘 다 (12-17 사용자) | Next.js도 [설치한 버전에 맞는 문서를 패키지에 넣는다](https://nextjs.org/docs/app/guides/ai-agents). 기각: 공개 주소만 두기([당근](https://seed-design.io/llms.txt)·[토스](https://tossmini-docs.toss.im/tds-mobile/llms.txt) 방식. 옛 버전을 쓰는 쪽도 최신 글을 읽는다), 문서 MCP 서버([당근](https://github.com/daangn/seed-design/tree/dev/packages/docs-mcp). 따로 게시하고 연결해야 하는데 문서가 54장뿐이다) |
| 알리는 방법 | README에 붙여 넣을 문구 (12-17 사용자) | [Vercel의 실험](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)에서 `AGENTS.md`는 100%, skill은 지시를 더해도 79%가 통과했다. Next.js 문서로 잰 값이다. 기각: skill도 함께 내기(관리할 글이 늘어난다) |
| 효과 확인 | AI 세션으로 재지 않는다 (12-17 사용자) | 비용을 쓰지 않는 쪽으로 정했고 많이 쓰이지 않을 것으로 본다. 그래서 "AI가 부품을 더 잘 쓴다"는 확인되지 않은 채로 남고, 문서에도 그렇게 적는다 |
| 로드맵의 완료 조건 | "AI 세션이 부품을 쓴 기록"을 "설치한 패키지에서 문구의 경로로 부품 문서를 찾아 읽을 수 있다"로 바꾼다 | 위 결정에서 따라온다. 세션을 돌리지 않으면 원래 조건은 채울 수 없다 |
| 글을 만드는 방법 | 빌드할 때 만들고 저장소에는 커밋하지 않는다. 변환은 직접 짠다 | 원본이 하나로 남는다. 기각: Storybook의 [manifest](https://storybook.js.org/docs/10/ai/manifests.md)(10.6.9에서는 기본이 꺼짐이고, 문서가 형식이 안정되지 않았다고 적는다), 손으로 따로 쓰기(두 벌이 어긋난다) |
| 문서만 고친 PR | 지금처럼 changeset을 요구하지 않는다 | 고친 글은 공개 주소에 바로 오르고 패키지에는 다음 버전에 실린다. 오타마다 버전을 올리지 않는다 |
| 버전 | 1.1.0 | 새 내용이 더해지고 고칠 것은 없다. 병합이 곧 npm 게시다 |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| 예제 코드에 저장소 안 메모(주석)나 테스트 코드가 섞인다 | 주석과 `play`를 뺀다. 결과에 `docs/` 경로나 닫힌 import 경로가 남으면 빌드를 실패시킨다 |
| 문서에 새 태그를 쓰면 글로 바뀌지 않고 조용히 빠진다 | 모르는 태그, 못 찾은 스토리, 풀리지 않은 링크가 있으면 실패시킨다 |
| 설치 용량이 늘어난다 | 묶음 크기(지금 133KB)를 전후로 재서 PR에 적는다 |
| 공개 주소의 글이 npm 버전보다 앞선다 | 공개 주소의 `llms.txt`에 "저장소 최신 기준이고, 설치한 버전의 글은 패키지 안에 있다"고 적는다 |
| 열려 있는 PR #758(빈 줄 규칙)이 파일 100여 개를 고친다 | 새 파일이 대부분이라 겹침이 적다. 먼저 병합되면 그 위로 다시 맞춘다 |

## 세부 계획

### 만드는 글

- **`llms.txt`**: 패키지 소개, 꼭 지킬 것 몇 줄(부품마다 자기 경로에서 가져오기, `UiTextsProvider` 필수), 시작하기, 부품 54개. 부품마다 링크와 소개 첫 문장을 적는다. 토큰 값 표는 커서(207KB) 저장소 링크만 둔다.
- **부품별 `.md`**: 지금 문서의 글과 순서 그대로. 아래만 바꾼다.

| 원본에 있는 것 | 바뀐 글 |
| --- | --- |
| 미리보기 `<Canvas of={…}>` 186곳 | 그 스토리의 코드. JSX를 바로 그리는 것 77곳은 그대로, 속성만 적은 것 72곳은 `<Button variant="outline">취소</Button>`처럼 풀어서, 따로 만든 예제 부품을 쓰는 것 37곳은 그 부품의 코드까지. 쓰인 import도 함께 적는다 |
| 속성 표 `<ArgTypes>` | 이름, 타입, 기본값, 필수, 설명을 적은 표 |
| 다른 부품으로 가는 Storybook 링크 | 그 부품 `.md`로 가는 상대 링크 |
| `<Meta>`, `<ComponentStatus>`, 문서의 import | 뺀다 |

### 바꾸는 파일

| 위치 | 변경 내용 |
| --- | --- |
| `scripts/lib/ui-docs.js`, `ui-docs.d.ts` (신규) | 문서 한 장을 글로 바꾸고 `llms.txt`를 만드는 함수. 코드 해석은 이미 있는 `typescript`, 서식은 `prettier`를 쓴다. 본뜬 파일은 `scripts/lib/story-docs.js`이고 `removePlay`(`scripts/lib/story-source.js`)를 다시 쓴다. 새 의존성은 없다 |
| `scripts/generate-ui-docs.js` (신규) | 파일을 읽고 쓰는 쪽. 출력 폴더를 인자로 받는다 |
| `scripts/check-story-docs.js` | 부품 목록과 속성을 읽는 부분을 함수로 떼어 위 스크립트와 함께 쓴다. 판정은 그대로 |
| `src/test/scripts/ui-docs.test.ts` (신규) | 세 가지 스토리 모양, 주석과 `play` 빼기, 링크, 속성 표, 실패해야 하는 경우 |
| `package.json`의 `pack:ui` | 빌드와 포장본 검사 사이에 글 만들기를 넣는다. CI와 게시 워크플로가 이 명령을 이미 쓴다 |
| `packages/ui/scripts/check-dist.js` | 부품마다 글이 있고 `llms.txt`의 링크가 모두 열리는지 본다 |
| `.github/workflows/ci.yml` "공용 UI 포장본 검사와 예제 앱 빌드" | 글 만드는 스크립트만 고친 PR에서도 돌게 경로를 더한다 |
| `.github/workflows/deploy-storybook.yml` | "사이트 조립"에서 `_site/ui`에 같은 글을 만든다. 주소는 `https://baechan.github.io/link-sphere_FE_NEW/ui/llms.txt` |
| `packages/ui/README.md` | "AI 도구에 알려 주기" 절. 아래 문구와 공개 주소 |
| `packages/ui/package.json`, `packages/ui/CHANGELOG.md` | `pnpm changeset version`으로 1.1.0 |
| `docs/DESIGN-SYSTEM-ROADMAP.md` | 7단계 완료와 바뀐 완료 조건, §4 AI 연동 줄, "하지 않기로 한 것"에 효과 확인 |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.5, `docs/FE-ARCHITECTURE.md` §18·§19, `docs/DEPLOY.md` | 포장본에 든 글, 문서를 쓸 때 지킬 것(쓸 수 있는 태그), 공개 주소 |
| `docs/plans/2026-12-16-design-system-stage-5-checks.md` 결과 블록 | PR 4 병합 뒤 확인 한 줄(지난 작업에서 남긴 것) |
| `docs/plans/2026-12-17-design-system-stage-7-ai-docs.md` (신규), `docs/PLANS-INDEX.md` | 이 계획의 사본, `pnpm docs:index` |

README에 넣을 문구:

```md
## UI 부품 (@baechan/ui)

화면을 만들거나 고치기 전에 `node_modules/@baechan/ui/dist/docs/llms.txt`에서 맞는 부품을 찾고, 그 부품의 문서를 읽은 뒤에 쓴다.
맞는 부품이 있으면 새로 만들지 않는다.
```

## 영향 범위

- **앱 사용자**: 달라지는 것이 없다. 앱 코드와 부품 코드를 고치지 않는다.
- **패키지를 설치해 쓰는 쪽**: 폴더가 하나 늘어난다. import 경로와 동작은 그대로다.
- **부품 문서를 고치는 사람**: 문서에 쓸 수 있는 태그가 정해진다. 벗어나면 CI가 실패한다.
- **공개 Storybook**: 화면은 그대로이고, 옆 주소에 글이 생긴다.

## 검증 방법

**완료 조건**

1. 빈 프로젝트(스크래치패드)에 묶음 파일을 설치해 `llms.txt`를 열고, 부품 54개의 링크가 모두 열린다.
2. 글에 남은 Storybook 태그, 주석, 테스트 코드, `docs/` 경로, 닫힌 import 경로가 0건이다.
3. 예제 코드 186곳이 모두 비어 있지 않고, 모양이 다른 세 종류를 골라 원본과 나란히 읽어 같은지 확인한다.
4. 일부러 깨 본다: 모르는 태그, 없는 스토리, 없는 부품으로 가는 링크, 글 하나 빠뜨리기. 모두 실패해야 한다.
5. 병합 뒤 Storybook 배포와 1.1.0 게시가 성공하고, npm에서 받은 묶음과 공개 주소에서 1번을 다시 확인한다.

**돌릴 명령**: `pnpm check`, `pnpm test`, `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, `node scripts/check-story-docs.js`, `pnpm test:storybook`, `pnpm build:example`, `pnpm test:e2e`, `pnpm check:changeset`, plan-verifier 대조.

**바꾸면 안 되는 것**: 부품 코드와 모양, 공개 import 경로, 지금 부품 문서의 글과 Storybook 화면, 기존 테스트의 기대값.

## 남은 것

- AI가 실제로 부품을 더 잘 쓰는지는 재지 않았다. 다른 프로젝트에서 쓰다가 AI가 부품을 못 찾거나 새로 만드는 일이 보이면 그때 문구와 글을 고친다.
- 다음은 8단계(운영: 기여 규칙, 폐기 절차, 사용량)이고 따로 계획한다.
