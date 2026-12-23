---
'@baechan/ui': minor
---

제목과 설명을 나눠 알리는 토스트 `showNoticeToast`를 더했습니다(`Experimental`).

- `@baechan/ui/lib/toast/NoticeToast`에서 가져옵니다. 한 줄로 끝나는 알림은 지금처럼 `toast`를 씁니다.
- 종류는 `variant`(`error`·`warning`·`success`·`info`)로 고릅니다. 오류와 경고는 닫을 때까지 남고, 나머지는 잠시 뒤 사라집니다. `duration`으로 바꿀 수 있습니다.
- `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.
