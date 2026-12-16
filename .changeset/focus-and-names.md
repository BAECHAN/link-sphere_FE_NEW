---
'@baechan/ui': minor
---

키보드 초점과 화면 낭독기가 읽는 이름을 고쳤습니다.

- `Dialog`·`AlertDialog`로 만든 모든 창은 닫히면 초점이 열기 직전에 있던 곳으로 돌아갑니다. 메뉴 항목으로 열었으면 메뉴를 연 버튼으로 갑니다. `onCloseAutoFocus`에서 `preventDefault()`를 부르면 직접 정할 수 있습니다.
- 닫기 버튼이 없는 `AlertDialog`는 열릴 때 초점이 창 안의 첫 버튼으로 갑니다.
- `ImageViewer`는 첫 장이나 마지막 장에 닿아 누르던 버튼이 막히면 반대쪽 버튼으로, `BackToTopButton`은 누르면 페이지 맨 앞으로 초점을 옮깁니다.
- `ImageAttachmentPreviews`는 하나를 빼면 다음 빼기 버튼으로, 맨 뒤를 뺐으면 그 앞 버튼으로 초점을 옮깁니다. 마지막 하나를 빼면 부품이 사라지므로 쓰는 쪽에서 옮겨야 합니다. 이때 쓰도록 `ImageAttachmentButton`이 `ref`를 받습니다.
- `FormCheckbox`와 `FormCheckboxGroup`은 오류 글을 화면 낭독기가 함께 읽게 잇고, 검증에 걸리면 초점을 받습니다. `FormCheckbox`는 안내 글도 잇고, 검증에 걸리면 테두리가 빨갛게 바뀝니다. `FormCheckboxGroup`은 `label`을 묶음의 이름으로 알립니다.
- `LinkThumbnail`은 이미지를 받지 못해도 `alt`를 읽습니다.
- 메뉴 조각에 `inset={false}`를 넘기면 들여 쓰지 않습니다.
