---
'@baechan/ui': minor
---

1.0.0 전에 이름과 모양을 정리했습니다. 쓰고 있다면 아래처럼 고칩니다.

- `KebabMenu`의 `className`이 펼쳐지는 메뉴가 아니라 ⋮ 버튼에 붙습니다. 버튼에 쓰던 `triggerClassName`은 `className`으로, 메뉴에 쓰던 `className`은 `contentClassName`으로 바꿉니다.
- `SearchInput`의 `shortcut`과 `@baechan/ui/lib/hooks/useKeydown`을 없앴습니다. 단축키가 필요하면 쓰는 쪽에서 글쇠를 듣고 `ref`로 초점을 줍니다.
- 문구 묶음 `UiTexts`에서 `authLayout`과 `errorLayout`을 빼고 `toaster.region`을 더했습니다. 문구를 직접 적었다면 고치고, `KO_UI_TEXTS`를 그대로 넘겼다면 할 일이 없습니다.
- `Toaster`를 `UiTextsProvider` 안에 둡니다. 밖에 두면 오류가 납니다. 토스트 영역과 닫기 버튼의 이름을 영어 대신 문구 묶음의 글로 읽습니다.
- `Button`·`Badge`·`FeaturedIcon`의 `variant`와 `Button`의 `size`에 `null`을 넘길 수 없습니다. 넘기지 않으면 기본값이 쓰입니다.
- `DropdownMenuItem`의 `variant`는 `default`와 `destructive`만 받습니다. 나머지 값은 `default`와 모양이 같았습니다.
- `PasswordInput`은 `onClear`와 `hasValue`를 받지 않습니다. 지우기 버튼이 비밀번호를 보는 버튼과 겹쳤습니다.

`Checkbox`에 `checked="indeterminate"`를 주면 가로줄이 보입니다. 전에는 바탕 없이 체크 표시만 보였습니다.
