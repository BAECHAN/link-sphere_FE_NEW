---
'@baechan/ui': minor
---

확인 창(`GlobalAlertDialogs`)의 확인 버튼 문구가 닫기 버튼과 같을 때, 화면 낭독기가 두 버튼을 같은 이름으로 읽던 것을 고쳤습니다.

- 오른쪽 위의 닫기 버튼은 취소와 같은 일을 합니다. `confirmText`가 닫기 문구와 같으면 이 버튼을 `cancelText`로 읽습니다. 화면에 보이는 모습은 그대로입니다.
- `AlertDialogContent`에 닫기 버튼을 읽는 이름을 정하는 `closeLabel`을 더했습니다. 넘기지 않으면 전과 같습니다.
- 코드에서 고칠 것은 없습니다.
