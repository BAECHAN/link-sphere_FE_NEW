---
'@baechan/ui': minor
---

버튼 옆에 작은 창을 펼치는 `Popover`를 더했습니다(`Experimental`).

- `@baechan/ui/atoms/popover`에서 `Popover`, `PopoverTrigger`, `PopoverContent`를 가져옵니다. 안에는 링크, 입력, 글을 무엇이든 넣을 수 있습니다. 할 일을 고르는 목록이면 지금처럼 `DropdownMenu`를 씁니다.
- Esc를 누르거나 바깥을 누르면 닫히고 초점이 버튼으로 돌아갑니다. 바깥을 누를 때 그 자리에 있던 것은 눌리지 않습니다.
- 창의 이름은 `PopoverContent`에 `aria-label`이나 `aria-labelledby`로 적어 주세요.
- 의존성 `@radix-ui/react-popover`가 늘어납니다.
- `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.
