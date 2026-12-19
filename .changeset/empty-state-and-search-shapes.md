---
'@baechan/ui': minor
---

`EmptyState`에 제목·아이콘·버튼 자리를, `SearchInput`에 테두리 모양을 더했습니다.

- `EmptyState`가 `icon`, `title`, `action`을 받습니다. 하나라도 주면 아이콘, 제목, 안내 글, 버튼 순서로 가운데에 쌓고 안내 글은 한 단계 작아집니다. 아무것도 안 주면 전과 같습니다.
- `SearchInput`에 `variant="outline"`이 생겼습니다. 테두리를 둘러 옅은 회색 화면에서도 칸이 보입니다. 밝은 테마의 바탕은 흰색이고 `className`으로 바꿉니다. 어두운 테마의 바탕은 `Input`과 같습니다. 적지 않으면 전과 같은 `filled`입니다.
- `@baechan/ui/tokens` 목록에서 `EmptyState`에 있던 값 두 개의 이름이 바뀌었습니다(`id` 기준으로 `empty-state.base.*`에서 `empty-state.root.base.*`). 값은 그대로이고 부품을 쓰는 코드는 고칠 것이 없습니다. 이 이름을 목록에서 직접 찾는 코드가 있다면 바꿔 주세요.
- `PasswordInput`의 보기 버튼에 `aria-pressed`를 두지 않는 까닭을 부품 문서에 적었습니다. 동작은 그대로입니다.
