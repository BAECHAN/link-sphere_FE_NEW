---
'@baechan/ui': minor
---

오류가 아닌 안내를 담는 상자 `Callout`을 더했습니다(`Experimental`).

- `@baechan/ui/elements/Callout`에서 가져옵니다. 뜻은 `variant`(`neutral`, `informative`, `positive`, `warning`, `critical`)로 고르고, 적지 않으면 `neutral`입니다.
- `title`(제목), `icon`(앞 아이콘, `null`이면 그리지 않음), `action`(아래 버튼이나 링크)을 받습니다. 글자는 늘 본문색이고 바탕·테두리·아이콘 색만 뜻을 따릅니다.
- 역할(`role`)을 달지 않아 나타나도 화면 낭독기가 하던 말을 끊지 않습니다. 바로 알려야 하면 `role="status"`를 넘겨 주세요. 폼을 보내지 못한 이유는 지금처럼 `FormAlert`로 알립니다.
- `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.
