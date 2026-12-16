---
'@baechan/ui': minor
---

`ImageAttachmentPreviews`가 사진마다의 상태를 받습니다(`statuses`). `uploading`이면 사진을 어둡게 덮고 도는 표시를, `rejected`이면 빨간 테두리와 경고 아이콘을 보입니다. 넘기지 않으면 지금과 같습니다.

문구 묶음 `UiTexts`에 `imageAttachmentField.uploadingAt`과 `imageAttachmentField.rejectedAt`이 생겼습니다. 문구를 직접 만들어 넘기는 앱은 두 값을 더해야 합니다.
