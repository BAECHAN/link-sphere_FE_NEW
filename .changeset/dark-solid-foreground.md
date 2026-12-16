---
'@baechan/ui': patch
---

어두운 테마에서 채운 색 위의 글자가 흐리던 것을 고쳤습니다.

- `fg.on-critical-solid`·`fg.on-informative-solid`·`fg.on-positive-solid`가 어두운 테마에서 흰색 대신 거의 검정입니다. 바탕과의 대비가 2.1~2.9에서 6.9~9.4로 올랐습니다(작은 글자의 기준은 4.5).
- `Button`과 `Badge`의 `destructive`는 흰 글자 그대로입니다. 어두운 테마에서 바탕을 옅게 칠해 어둡기 때문입니다.
- 어두운 테마에서 이 세 바탕색에 `text-white`를 직접 얹어 쓰고 있었다면 `text-fg-on-critical-solid`처럼 짝이 되는 글자색으로 바꿔 주세요.
