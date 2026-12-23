---
'@baechan/ui': patch
---

창이나 메뉴가 닫히는 동안 안쪽 버튼을 또 누르면 같은 동작이 두 번 실행되던 것을 고쳤습니다.

- `Dialog`, `AlertDialog`, `DropdownMenu`와 이 부품으로 만든 것(`GlobalAlertDialogs`, `SheetDialogContent`, `ImageViewer`, `KebabMenu`)이 해당합니다.
- 흐려지며 닫히는 동안에는 안쪽의 클릭을 무시합니다. 확인 창의 `onConfirm`과 메뉴 항목의 `onClick`이 빠르게 두 번 눌러도 한 번만 불립니다.
- 코드에서 고칠 것은 없습니다.
