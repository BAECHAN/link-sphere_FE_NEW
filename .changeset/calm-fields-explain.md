---
'@baechan/ui': minor
---

입력칸 아래에 안내나 오류 글을 한 줄로 보이는 `FieldMessage`를 더했습니다(`Experimental`).

- `@baechan/ui/elements/FieldMessage`에서 가져옵니다. `variant`(`default`, `success`, `error`)로 색을, `size`(`default` 14px, `sm` 12px)로 글자 크기를 정합니다.
- `FormField`와 `FormInput`처럼 react-hook-form에 묶인 부품 밖에서도 같은 모양의 글을 그릴 때 씁니다. 입력칸의 `aria-describedby`에 `id`를 이어 주세요.
- `FormField`도 안에서 이 부품을 씁니다. 화면에 보이는 모습과 `id`는 그대로입니다.
- `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.
