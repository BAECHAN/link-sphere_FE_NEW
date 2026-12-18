---
'@baechan/ui': minor
---

`Badge`에 상태의 뜻에 맞는 색을 고르는 `tone`을 더하고, 포인트 색이나 흐린 글을 잘못 따라가던 색 두 가지를 바로잡았습니다.

- `Badge`에 `tone`이 생겼습니다. `positive`(성공), `warning`(주의), `critical`(위험), `informative`(안내)를 세 모양(`default`, `secondary`, `outline`)에 모두 쓸 수 있습니다. 적지 않으면 전과 같습니다.
- `Badge`의 `variant="destructive"`는 2.0.0에서 없앨 예정입니다. 그때까지 똑같이 보입니다. `<Badge tone="critical">`로 바꿔 주세요. 어두운 테마에서는 바탕이 더 밝아지고 글자가 어두워집니다.
- `Tooltip`이 포인트 색을 따라가지 않습니다. 포인트 색을 바꾼 프로젝트에서는 말풍선이 검정(어두운 테마에서는 밝은 회색)이 됩니다. 전처럼 포인트 색을 쓰려면 CSS 변수 `--bui-color-bg-neutral-solid`와 `--bui-color-fg-on-neutral-solid`를 덮어쓰세요.
- `Button`의 `outline`·`ghost`가 감싼 영역의 글자색을 물려받지 않고 본문색으로 보입니다. 흐린 글 안에서 막힌 버튼처럼 보이던 것을 고쳤습니다. 색을 칠한 바탕 안이라 그 영역의 글자색이 필요하면 `className="text-inherit"`를 넘겨 주세요.
- 옅은 상태 색과 그 위의 글자 색 이름이 늘었습니다(`bg-bg-positive-weak`, `text-fg-positive-contrast` 등). 목록은 `node_modules/@baechan/ui/dist/docs/colors.md`에 있습니다.
