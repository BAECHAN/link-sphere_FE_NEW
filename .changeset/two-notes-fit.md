---
'@baechan/ui': minor
---

여러 줄 입력칸 `FormTextarea`와 토스트의 두 번째 버튼을 더했습니다.

- `@baechan/ui/elements/form/FormTextarea`에서 가져옵니다(`Experimental`). `FormInput`처럼 react-hook-form과 이어지고, `maxCount`를 주면 입력칸 아래 오른쪽에 글자 수를 보입니다. 앞뒤 공백은 빼고 세며, 넘게 적어도 자르지 않습니다.
- `toast`에 `secondaryAction`을 넘기면 `action` 오른쪽에 두 번째 버튼이 놓입니다. 자리가 좁으면 두 버튼이 함께 아래 줄로 내려갑니다. 버튼이 하나이거나 없는 토스트는 그대로입니다.
- `Experimental`인 `FormTextarea`는 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.
