---
'@baechan/ui': patch
---

열린 창을 다른 창으로 바꿔 연 뒤 닫으면 초점이 화면 맨 앞으로 빠지던 것을 고쳤습니다.

- `Dialog`, `AlertDialog`와 이 부품으로 만든 것(`GlobalAlertDialogs`, `SheetDialogContent`, `ImageViewer`)이 해당합니다.
- 앞 창 안의 버튼으로 새 창을 열면 그 버튼은 앞 창과 함께 사라집니다. 이제 새 창을 닫으면 앞 창을 연 버튼으로 돌아갑니다.
- 코드에서 고칠 것은 없습니다.
