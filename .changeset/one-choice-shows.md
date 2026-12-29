---
'@baechan/ui': minor
---

여러 항목을 펼쳐 보이고 그 가운데 하나를 고르는 라디오 묶음 `FormRadioGroup`을 더했습니다(`Experimental`).

- `@baechan/ui/elements/form/FormRadioGroup`에서 가져옵니다. `FormInput`처럼 react-hook-form과 이어지고, 값은 고른 항목의 `value` 하나입니다.
- 항목마다 이름 아래의 설명(`description`)과, 고른 동안 바로 아래에 보일 내용(`content`)을 넣을 수 있습니다.
- `columns={2}`로 한 줄에 둘씩 놓고, `hideLabel`로 묶음의 이름을 화면 낭독기에만 읽히게 합니다.
- 토큰 CSS가 라디오를 감싼 `label`에도 손 모양 커서를 붙입니다. 막힌 라디오는 빼고, 직접 만든 라디오에도 적용됩니다.
- `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.
