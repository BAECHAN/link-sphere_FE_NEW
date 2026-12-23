# 디자인 시스템 운영: 부품을 들이고 없애는 순서

> **문서 성격**: 절차 — 공용 UI 패키지(`packages/ui`, `@baechan/ui`)에 새 부품을 들일 때, 부품이나 속성을 없앨 때, 얼마나 쓰이는지
> 볼 때 따라 하는 순서다. 왜 그렇게 정했는지는 [`DESIGN-SYSTEM-PRINCIPLES.md`](./DESIGN-SYSTEM-PRINCIPLES.md)가 정본이다.
>
> **대상 독자**: 패키지에 부품을 더하거나 없앨 개발자와 AI 세션.
>
> **읽고 나면**: 새 부품을 어떤 상태로 들이고 언제 `Ready`로 올리는지, 쓰던 부품을 어느 버전에서 알리고 어느 버전에서 지우는지
> 안다.
>
> **마지막 검토**: 2026-12-17

## 한눈에 보기

상태 셋의 뜻은 [원칙 문서 §4](./DESIGN-SYSTEM-PRINCIPLES.md#4-상태-단계)에 있다. 버전 세 자리(주·부·수)의 약속은
[패키지 README "버전 약속"](../packages/ui/README.md#버전-약속)에 있다.

```mermaid
flowchart LR
  A["쓰는 화면이 생김"] --> B["Experimental<br/>부 버전으로 게시<br/>버전 약속 밖"]
  B -->|"실제 화면에서 써 보고<br/>고칠 이름·모양이 없음"| C["Ready<br/>이름·모양은<br/>주 버전에서만 바꿈"]
  C -->|"대신 쓸 것을 정함"| D["Deprecated<br/>부 버전으로 알림"]
  D -->|"다음 주 버전"| E["삭제"]
  B -->|"쓸모가 없음"| E
```

## 새 부품을 들일 때

1. **쓰는 화면이 있는지 본다.** 없으면 만들지 않는다. 있으면 [Storybook](https://baechan.github.io/link-sphere_FE_NEW/storybook/)에서
   비슷한 부품을 찾아 속성을 더해 되는지 먼저 본다.
2. **범용인지 앱 전용인지 가른다.** 기준은 [원칙 문서 §3](./DESIGN-SYSTEM-PRINCIPLES.md#3-경계-기준)이다. 앱 전용이면 `src/shared/ui`에
   두고 아래 순서는 따르지 않는다.
3. **한 PR에 넣는다.** 모양이 있는 부품이라 병합 전에 화면을 보여 준다.

   | 넣을 것      | 규칙이 있는 곳                                                                                                                                      |
   | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
   | 부품         | [원칙 문서 §1.4](./DESIGN-SYSTEM-PRINCIPLES.md#14-api-규칙) (속성 이름, `className`, `ref`)                                                         |
   | 부품 토큰    | 레시피를 읽거나, 읽지 않으면 계약 표의 `COMPONENT_TOKENS_OUTSIDE`에 이유를 적는다([`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md) §5 "부품 토큰")          |
   | 스토리       | [`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §18. 상태 태그는 `tags: ['experimental']`                                                              |
   | 부품 문서    | 같은 §18 "부품 문서"                                                                                                                                |
   | 계약 표      | `packages/ui/src/ApiContract.test.tsx`. elements·layouts는 꼭 적는다. atoms는 저절로 검사되어, 혼자 그릴 수 없거나 자기 DOM 요소가 없을 때만 적는다 |
   | 접근성 린트  | 받은 속성을 HTML 요소 하나에 그대로 넘기는 부품이면 `eslint.config.js`의 `settings['jsx-a11y'].components`에 잇는다. 빠뜨려도 오류가 나지 않는다    |
   | 분류표 한 줄 | [원칙 문서 §5](./DESIGN-SYSTEM-PRINCIPLES.md#5-부품-분류표)                                                                                         |
   | changeset    | `minor` (`changelog-release` skill "공용 UI 패키지 이력")                                                                                           |

4. **화면에 배포해 써 본 뒤 `ready`로 올린다.** [`Ready` 조건](./DESIGN-SYSTEM-PRINCIPLES.md#4-상태-단계)을 모두 채웠으면 스토리의 태그를
   `['ready']`로 바꾸는 PR을 낸다. 이때부터 버전 약속이 걸리므로 changeset `minor`를 함께 넣는다. 스토리만 고친 PR이라 CI는
   changeset이 빠져도 알려 주지 않는다.

실험 부품은 이름이나 모양을 바꿀 때도 `minor`다. 쓸모가 없으면 아래 순서를 거치지 않고 부 버전에서 지운다.

## 부품이나 속성을 없앨 때

`Ready` 부품은 먼저 부 버전에서 알리고, 다음 주 버전에서 지운다. 사이에 둘 기간은 정하지 않는다. SemVer도 기간 대신 _"제거될
것이라 표시한 부버전 배포를 최소한 한 번은 진행"_ 하라고 쓴다([SemVer 한국어](https://semver.org/lang/ko/), 자주 묻는 질문).

1. **대신 쓸 것을 정한다.** 쓰는 곳은 `pnpm graph:focus "<부품 파일 이름>" --text`로 찾는다.
2. **부 버전에서 알린다.** 아래를 함께 고치고 changeset은 `minor`로 넣는다.

   | 고칠 곳                  | 부품을 없앨 때                                                     | 속성을 없앨 때                                   |
   | ------------------------ | ------------------------------------------------------------------ | ------------------------------------------------ |
   | 스토리의 태그            | `['deprecated']`                                                   | 그대로 둔다                                      |
   | 코드의 주석              | 파일이 내보내는 부품마다 설명 글 아래에 `@deprecated <대신 쓸 것>` | 속성의 설명 글 아래에 `@deprecated <대신 쓸 것>` |
   | 부품 문서의 소개 글·예제 | 무엇으로 어떻게 옮기는지                                           | 예제에서 그 속성을 뺀다                          |

   주석은 쓰는 쪽 편집기에서 취소선과 도움말로 보인다. 태그는 부품 문서의 배지와 목록의 표시가 되고, 둘 다 AI가 읽을 글에 실린다.

   **속성의 값 하나만 없앨 때**(예: `Badge`의 `variant="destructive"`)는 `@deprecated`를 쓰지 않는다. 값에 단 주석은 편집기의
   도움말에도 자동 완성에도 나오지 않는다(2026-12-17 TypeScript 5.9.3의 언어 서비스로 확인). 대신 그 속성의 설명 글에 언제
   없어지는지와 대신 쓸 것을 적고, 부품 문서에 옮기기 전후의 코드를 둔다.

3. **이 앱을 먼저 옮긴다.** 폐기 예정인 동안에는 버그만 고친다.
4. **다음 주 버전에서 지운다.** changeset은 `major`로 넣고 옮기기 전후의 코드를 함께 적는다. [원칙 문서 §5](./DESIGN-SYSTEM-PRINCIPLES.md#5-부품-분류표)의
   줄과 계약 표의 줄도 지운다.

**CI가 막는 것**: 태그와 코드 주석 가운데 하나만 바꿨거나 대신 쓸 것을 비웠으면 "부품 문서 확인"
(`scripts/check-story-docs.js`)이 실패한다.

**CI가 못 보는 것**

- 속성이나 속성의 값을 없앤다고 적었는지, 부품 문서에 옮기는 법을 적었는지는 보지 못한다.
- 조각 하나만 없애는 일(예: `Card`는 두고 `CardAction`만)은 구별하지 못하고 실패로 본다. 처음 그럴 때 규칙을 고친다.

## 얼마나 쓰이는지 볼 때

부품이나 속성을 없애기 전, 주 버전을 올리기 전에 본다. 저장소 루트에서 돌린다. 따로 모으거나 기록하는 장치는 두지 않았다.

**1. 설치한 수** (최근 7일)

```bash
curl -s https://api.npmjs.org/downloads/point/last-week/@baechan/ui
```

CI와 자동 수집기가 받은 것도 세므로 사람 수로 읽지 않는다. 이 문장은 이 문서의 판단이다.

**2. 패키지를 적은 저장소**

```bash
gh search code "@baechan/ui" --owner BAECHAN --filename package.json --json repository,path \
  --jq '.[] | "\(.repository.nameWithOwner) \(.path)"'
```

`BAECHAN` 계정의 저장소만 찾는다. _"기본 브랜치만 색인"_ (번역, [GitHub 문서](https://docs.github.com/en/search-github/searching-on-github/searching-code))하므로
다른 브랜치에서 쓰는 것은 나오지 않는다.

**3. 이 앱에서 부품마다 쓰는 파일 수**

```bash
grep -roE "@baechan/ui/(atoms|elements|layouts)/[A-Za-z/-]+" src --include='*.ts' --include='*.tsx' \
  --exclude='*.test.*' --exclude='*.stories.tsx' | sort -u | cut -d: -f2 | sort | uniq -c | sort -rn
```

부품이 다른 부품 안에서 쓰이는 것은 세지 않는다. 어떤 속성을 쓰는지는 파일을 열어 본다.

**2026-12-17의 값**

| 명령 | 값                                                                                                                                                                                                                                    |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `package @baechan/ui not found`. 처음 게시한 지 하루라 아직 집계가 없다                                                                                                                                                               |
| 2    | 이 저장소 하나(앱, 예제 앱, 패키지 자신의 `package.json`)                                                                                                                                                                             |
| 3    | 50줄: 부품 49개와 확인 창을 여는 함수 `alertDialog`. 많은 순으로 `button` 39, `card` 13, `CenteredSpinner` 8. 나오지 않는 부품 5개(`alert-dialog`, `checkbox`, `label`, `required-mark`, `PasswordInput`)는 다른 부품 안에서만 쓰인다 |

## 관련 문서

- [`DESIGN-SYSTEM-PRINCIPLES.md`](./DESIGN-SYSTEM-PRINCIPLES.md) — 경계 기준, 상태의 뜻, API 규칙
- [`DESIGN-SYSTEM-ROADMAP.md`](./DESIGN-SYSTEM-ROADMAP.md) §5 — 단계와 상태
- [`DEPLOY.md`](./DEPLOY.md) "공용 UI 패키지 게시 (npm)" — 버전을 올려 npm에 올리는 순서
- [계획](./plans/2026-12-17-design-system-stage-8-operations.md) — 이 절차를 정한 이유와 버린 대안
