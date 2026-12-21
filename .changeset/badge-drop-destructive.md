---
'@baechan/ui': major
---

`Badge`의 `variant="destructive"`를 없앴습니다. 1.2.0에서 알린 대로입니다. `tone="critical"`로 바꿔 주세요. 바꾸지 않으면 타입 오류가 나고 빨간 배경이 칠해지지 않습니다.

```tsx
// 전
<Badge variant="destructive">거절됨</Badge>

// 후
<Badge tone="critical">거절됨</Badge>
```

밝은 테마에서는 전과 같은 색입니다. 어두운 테마에서는 바탕이 더 밝아지고 글자가 어두워집니다. `Button`과 `DropdownMenuItem`의 `variant="destructive"`는 그대로입니다. 토큰 목록에서는 `badge.variant.destructive`로 시작하는 이름 세 개가 없어집니다.
