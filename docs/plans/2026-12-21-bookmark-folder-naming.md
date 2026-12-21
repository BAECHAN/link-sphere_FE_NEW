# 백엔드의 `Folder…` 이름을 `BookmarkFolder…`로 맞춤

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #834 · 2026-12-21 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이 대조는 프론트엔드(PR 2)를 본 것이다. 백엔드(PR 1)는 BE #326으로 먼저 병합·배포했고, 운영 스펙에 새 이름만 있는 것을 확인한 뒤 스펙을 받았다
- 이탈(절차): 계획은 백엔드 배포를 확인한 뒤 프론트를 고치는 순서였으나, 배포를 기다리는 동안 이름을 가리키는 코드와 문서를 먼저 고쳤다. 생성 파일은 계획대로 배포 확인 뒤에 받았다
- 계획에 없던 변경(보강): 문서 동기화 — 고친 문서 3개의 "마지막 검토" 줄

<!-- plan-result:end -->

> 동작은 바꾸지 않고 이름만 바꾼다. 백엔드에서 `Bookmark` 없이 `Folder`만 쓰는 타입과 함수를 프론트처럼 `BookmarkFolder…`로 바꾸고,
> 프론트는 새 스펙을 받아 맞춘다. 저장소 2개, PR 2개(백엔드 먼저, 배포 뒤 프론트)다.

## Context

프론트는 `BookmarkFolder`, `createBookmarkFolder`처럼 쓰는데 백엔드에는 `FolderResponse`, `createFolder`처럼 `Folder`만 쓰는 이름이 섞여 있다.
사용자가 2026-12-21에 "프론트엔드처럼 구체적으로 하는 방향으로 맞추자"고 했다.

**지금 상황** (BE `origin/main` `d8f9b3e`에서 직접 검색)

- 클래스·저장소·테이블은 이미 `BookmarkFolder…`다. 어긋난 것은 DTO, 예외 하나, 조회 결과 타입 하나, Controller·Service 함수다.
- 같은 폴더 예외인데 `BookmarkFolderNotFoundException`과 `DuplicateFolderNameException`이 나란히 있다.
- DTO 이름과 Controller 함수 이름은 공개 API 스펙에 실린다(스키마 이름, `operationId`). 주고받는 JSON에는 이름이 실리지 않아 바뀌어도
  실행 중인 프론트는 그대로 동작한다.
- 프론트에서 스펙 이름을 직접 쓰는 코드는 `bookmark-folder.dto.ts`, `interaction.dto.ts`, `bookmark-folder.contract.test.ts` 세 파일이다.
- 지금 운영 스펙과 프론트에 커밋된 `openapi.json`은 같다(12-21에 정규화해 비교, 차이 0줄).

```mermaid
flowchart LR
    A["BE PR<br/>이름 변경"] --> B["병합 → Lambda 배포<br/>운영 스펙의 이름이 바뀜"]
    B --> C["FE에서 pnpm codegen:fetch<br/>운영 스펙을 받음"]
    C --> D["FE PR<br/>openapi.json·openapi.gen.ts와<br/>이름을 가리키는 세 파일"]
    B -. "그 사이 실행 중인 FE" .-> E["영향 없음<br/>주소와 JSON이 그대로"]
```

**완료 조건**

- 백엔드: 아래 표의 옛 이름이 `src`와 `docs/BE-ARCHITECTURE.md`에 0건이다(`CHANGELOG.md`와 `docs/plans/`의 옛 기록 제외).
- 운영 스펙과 새 스펙의 차이가 스키마 이름과 `operationId`뿐이다.
- 프론트: `pnpm codegen` 결과가 커밋된 것과 같고, 커밋된 스펙이 운영과 같다.
- 두 저장소의 머지 게이트가 통과한다. 테스트의 기대값은 그대로다.
- 병합은 PR마다 사용자 승인 뒤에 한다.

## 대화와 달라진 점

- 첫 질문에서 바꿀 타입을 9개라고 했으나 8개다. `FolderBookmarkCount`·`BatchFolderBookmarksRequest`는 이미 `Bookmark`가 들어 있어 빼고,
  `BookmarkFoldersResponse`를 더했다. 둘 다 질문 카드로 답을 받았다(12-21).

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 범위 | 타입과 함수 모두 (**사용자**, 12-21 카드) | 프론트 함수(`createBookmarkFolder`)와 같아지고, `PostService.deletePost`처럼 대상을 다 적는 백엔드 방식과도 맞다. 기각: 타입만(짧지만 프론트와 계속 다름) |
| `BookmarkFoldersResponse` | `PostBookmarkResponse`로 바꿈 (**사용자**, 12-21 카드) | 새 `BookmarkFolderResponse`(폴더 하나)와 `s` 하나 차이인데 내용은 글의 북마크 상태다. 프론트 `interaction.dto.ts:16`이 이미 쓰는 이름이다. 기각: 그대로 두기 |
| 이미 `Bookmark`가 든 이름 | 그대로 (**사용자**, 12-21 카드) | `FolderBookmarkCount`, `BatchFolderBookmarksRequest`. 기각: `BookmarkFolderBookmarkCount`처럼 두 번 넣기 |
| `batchAddBookmarksToFolder`·`batchRemoveBookmarksFromFolder` | 그대로 (**사용자**, 같은 카드 설명) | 이미 `Bookmarks`가 들어 있다 |
| 변수·필드·경로 변수 | 그대로 (**사용자**, 첫 카드 앞 설명) | `folder`, `folders`, `folderId`, `folderKey`. 필드와 경로 변수는 API 계약이고 프론트도 같은 이름을 쓴다 |
| 오류 코드 | 그대로 (**사용자**, 같은 설명) | `FOLDER_NOT_FOUND`, `DUPLICATE_FOLDER_NAME`. 프론트 `error-code.ts`가 이 글자로 가른다 |
| 예외를 다루는 함수 둘 | 예외 이름을 따라 바꿈 (Claude) | `handleDuplicateFolderNameException`, `asDuplicateFolderName`. 이름 안에 예외 이름이 들어 있다 |
| Service 안의 private 함수 | 그대로 (Claude) | `validFolderName`, `resolveFolderKey`. 클래스 밖에서 보이지 않고, 뒤쪽은 `folderKey`라는 값 이름을 딴 것이다 |
| 프론트의 별칭 `BookmarkFoldersResponse` | 그대로 두고 가리키는 스펙 이름만 바꿈 (Claude) | 프론트에는 `BookmarkFolderResponse`가 없어(`BookmarkFolder`로 부름) 헷갈리는 짝이 생기지 않는다 |
| 순서 | 백엔드 배포 뒤 프론트 (Claude) | 프론트 스펙은 운영에서 받아 온다(`docs/OPENAPI-CODEGEN.md` §5-1) |

새로 만드는 함수·타입은 없다.

### 비슷한 이름 확인

| 새 이름 | 비슷한 기존 이름 | 판단 |
| --- | --- | --- |
| `createBookmarkFolder` / `deleteBookmarkFolder` | `addBookmarkFolder` / `removeBookmarkFolder`(`InteractionService`) | 앞은 폴더 자체를 만들고 없앤다. 뒤는 글을 폴더에 넣고 뺀다. 백엔드 동사 표의 `delete`·`remove` 뜻과 맞고, 프론트도 네 이름을 나란히 쓴다 |
| `getBookmarkFolders` | `clearBookmarkFolders`, `getBookmarkedPosts` | 동사나 대상이 달라 구분된다 |
| `PostBookmarkResponse` | `PostBookmarkCount`, `putPostBookmark` | 모두 "글의 북마크"라는 같은 뜻이다 |
| `BookmarkFolderListResponse` | `BookmarkFolderResponse` | `List`로 갈린다. 프론트 이름과 같다 |

### 위험 관리

- **호환성 검사(`api-compat`)가 이름 변경을 막을 수 있다** — oasdiff가 `operationId`와 스키마 이름 변경을 막지 않는 등급(INFO)으로 본다는
  내용은 서브에이전트가 요약으로만 읽었고 원문을 확인하지 못했다. 순서 2단계에서 직접 돌려 본다. 깨지는 변경으로 나오면
  `breaking-api` 라벨을 임의로 붙이지 않고 멈춰 묻는다.
- **스펙에서 이름이 겹침** — `operationId`가 겹치면 springdoc이 뒤에 `_1`을 붙일 수 있다. 새 이름 여섯은 지금 스펙에 없고, 스펙 차이로 다시 본다.
- **한글 조사가 붙은 이름을 놓침** — 정규식 `\b`가 언어에 따라 `createFolder와`를 놓친다. 영문·숫자·`_`만 경계로 보고, 끝난 뒤 `git grep -P`로 확인한다.
- **배포 사이의 알림** — 프론트 스펙 대조(`openapi-drift-check`)는 매일 09:00(한국)에 돈다. 두 PR 사이에 이 시각이 끼면 차이 이슈가 열릴 수 있다. 같은 날 잇는다.
- **다른 세션과 겹침** — 먼저 병합된 쪽 위로 rebase하고 다른 워크트리는 건드리지 않는다.

## 세부 계획

### 백엔드 (PR 1)

#### 타입 (8개)

| 위치 | 기존 | 신규 |
| --- | --- | --- |
| `domain/interaction/BookmarkFolderDTO.kt` | `CreateFolderRequest` | `CreateBookmarkFolderRequest` |
| 〃 | `UpdateFolderRequest` | `UpdateBookmarkFolderRequest` |
| 〃 | `FolderResponse` | `BookmarkFolderResponse` |
| 〃 | `FolderPinResponse` | `BookmarkFolderPinResponse` |
| 〃 | `FolderListResponse` | `BookmarkFolderListResponse` |
| 〃 (쓰는 곳은 `InteractionController`·`InteractionService`) | `BookmarkFoldersResponse` | `PostBookmarkResponse` |
| `domain/interaction/BookmarkFolderItemRepository.kt` | `FolderLastUsed` | `BookmarkFolderLastUsed` |
| `global/exception/` (파일도 `git mv`) | `DuplicateFolderNameException` | `DuplicateBookmarkFolderNameException` |

#### 함수 (11개와 예외를 따라가는 2개)

| 위치 | 기존 | 신규 |
| --- | --- | --- |
| `BookmarkFolderController`·`BookmarkFolderService` | `getFolders` | `getBookmarkFolders` |
| 〃 | `createFolder` | `createBookmarkFolder` |
| 〃 | `updateFolder` | `updateBookmarkFolder` |
| 〃 | `deleteFolder` | `deleteBookmarkFolder` |
| `BookmarkFolderController` | `putFolderPin` | `putBookmarkFolderPin` |
| 〃 | `deleteFolderPin` | `deleteBookmarkFolderPin` |
| `BookmarkFolderService` | `setFolderPinned` | `setBookmarkFolderPinned` |
| 〃 (private) | `asDuplicateFolderName` | `asDuplicateBookmarkFolderName` |
| `GlobalExceptionHandler` | `handleDuplicateFolderNameException` | `handleDuplicateBookmarkFolderNameException` |

#### 따라 고칠 곳

| 위치 | 변경 내용 |
| --- | --- |
| `BookmarkFolderLimits`, `BookmarkFolderRepository`, `InteractionMemberEventListener`, `GlobalExceptionHandler` 등 | 주석에 적힌 옛 이름 |
| `BookmarkFolderControllerTest`, `BookmarkFolderServiceTest`, `InteractionControllerTest` | 부르는 이름, 테스트 제목 속 이름, `TestFolderLastUsed` → `TestBookmarkFolderLastUsed`. 단언은 그대로 |
| `docs/BE-ARCHITECTURE.md` | 옛 이름 5곳(613·756·989·1084·1197행 부근)과 "마지막 검토" |
| `docs/plans/2026-12-21-bookmark-folder-naming.md` (신규) | 이 계획의 사본. 프론트에도 같은 사본을 둔다 |

### 프론트엔드 (PR 2, 백엔드 배포 뒤)

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/api/generated/openapi.json`, `openapi.gen.ts` | `pnpm codegen:fetch` → `pnpm codegen`으로 다시 만든다 |
| `src/entities/bookmark/folder/model/bookmark-folder.dto.ts` | 가리키는 스키마 이름 4개와 주석. 내보내는 별칭 이름은 그대로 |
| `src/entities/interaction/model/interaction.dto.ts` | `Schemas['BookmarkFoldersResponse']` → `Schemas['PostBookmarkResponse']` |
| `src/entities/bookmark/folder/config/bookmark-folder.contract.test.ts` | `createFolder`·`updateFolder` → `createBookmarkFolder`·`updateBookmarkFolder`. 기대값은 그대로 |
| `bookmark-folder.queries.ts:336`, `error-code.ts:34`, `interaction.queries.test.ts:74` | 백엔드 이름을 적은 주석 |
| `docs/BOOKMARK.md`, `docs/FE-ARCHITECTURE.md` §18, `docs/OPENAPI-CODEGEN.md` §5-6 표 | 백엔드 이름을 적은 곳. `OPENAPI-CODEGEN.md` §4는 지난 일이라 그대로 |
| `docs/plans/2026-12-21-bookmark-folder-naming.md` (신규), `docs/PLANS-INDEX.md` | 계획 사본과 `pnpm docs:index` 결과 |

프론트의 지역 이름 `createFolder`·`deleteFolder`(`useNewFolderInput.ts` 등)는 백엔드 이름이 아니라 그대로 둔다.
두 저장소 모두 `CHANGELOG.md`에는 적지 않는다. 사용자가 느끼는 동작이 바뀌지 않는다.

### 순서

1. 백엔드 워크트리를 만든다(`git -C <BE> worktree add`, `./scripts/worktree-bootstrap.sh`). 이름을 바꾸고 주석·문서를 맞춘다.
2. `./gradlew ktlintCheck test` → `./gradlew openApiSpec` → 운영 스펙과 비교하고 oasdiff를 돌린다.
3. `plan-verifier` 대조 → PR 1 → CI 확인 → 보고. 사용자 승인 뒤 squash 병합 → Lambda 배포 성공과 운영 스펙의 새 이름 확인.
4. 프론트 워크트리에서 스펙을 받아 고친다 → 검증 → `plan-verifier` 대조 → PR 2 → CI 확인 → 보고.
5. 사용자 승인 뒤 squash 병합 → 배포 성공 확인 → 두 저장소의 워크트리와 로컬 브랜치 정리.

## 영향 범위

- **백엔드**: 코드·테스트 14개 파일, 문서 1개, 계획 사본 1개.
- **프론트**: 생성 파일 2개, 코드·테스트 6개, 문서 3개, 계획 사본과 색인.
- **바뀌는 계약**: 공개 스펙의 스키마 이름(위 DTO 6개와 그것을 감싼 `ApiResponse…`)과 `operationId` 6개. Swagger 문서 화면에도 새 이름이 보인다.
- **그대로인 것**: API 주소, 요청·응답 JSON, 오류 코드와 문구, DB, 화면.
- **되돌리기**: PR을 되돌리면 된다. 데이터가 바뀌지 않는다.

## 검증 방법

| 확인 | 방법 |
| --- | --- |
| 백엔드 컴파일·서식·테스트 | `./gradlew ktlintCheck test`. 통합 테스트·`api-compat`·`serving-path`는 PR CI |
| 스펙 차이가 이름뿐인지 | 새 스펙에 옛 이름 → 새 이름 표를 거꾸로 적용한 뒤 운영 스펙과 `jq -S`로 비교해 차이 0줄 |
| 깨지는 변경이 없는지 | `docs/CI-CHECK-GATE.md` §4.1의 로컬 재현 명령(oasdiff v1.35.0) |
| 백엔드 옛 이름 | 옛 이름 전부를 `git grep -nP`로 찾아 `CHANGELOG.md`·`docs/plans/`에만 남는지 |
| 운영 반영 | 배포 뒤 `https://linksphere.click/api/v3/api-docs`에 새 이름이 있고 옛 이름이 없는지 |
| 프론트 | `pnpm check`, `pnpm test`, `pnpm check:docs`, `node scripts/check-openapi-drift.js`와 같은 비교(운영 스펙과 차이 0줄). e2e는 PR CI |

새 테스트는 만들지 않는다. 동작이 그대로라 기존 테스트가 기대값 변경 없이 통과하는 것이 증거다. 화면이 바뀌지 않아 녹화도 하지 않는다.

## 남은 것

- 프론트에는 같은 데이터를 부르는 별칭이 둘(`PostBookmarkResponse`, `BookmarkFoldersResponse`) 남는다. 하나로 합치는 일은 이번 범위 밖이다.
- "폴더 이름은 `BookmarkFolder`로 쓴다"를 막는 검사는 넣지 않는다.
- 저장소 밖 코드 지도(floorplan)의 이름은 다음 "평면도 업데이트" 때 맞춰진다.
