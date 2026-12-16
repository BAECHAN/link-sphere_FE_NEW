import { cn } from '@baechan/ui/lib/tailwind/utils';
import { CHARACTER_COUNT_RECIPE } from '@baechan/ui/recipes/CharacterCount.recipe.gen';
import { commaizeNumber } from '@baechan/ui/lib/format/number';

export interface CharacterCountProps {
  /** 지금 길이예요. 무엇을 한 글자로 셀지는 쓰는 쪽이 정해요. */
  current: number;
  /** 가장 긴 길이예요. `current`가 이 값을 넘으면 빨간색으로 바뀌어요. */
  max: number;
  /** 숫자 뒤에 바로 붙일 단위나 기준이에요. */
  suffix?: string;
  /** 입력칸의 `aria-describedby`가 가리킬 이름이에요. */
  id?: string;
  /** 글자 수에 더할 클래스예요. */
  className?: string;
}

// 사용한 양과 상한을 `0 / 140`처럼 나란히 보이는 형태는 Material 글자 수 카운터를, 입력칸 아래 자리는 GOV.UK 글자 수
// 컴포넌트를 따랐다 - 시안 비교 후 입력칸 아래 오른쪽(A안)으로 결정(docs/DECISIONS.md 2026-11-04).
//
// 넘으면 색만 바뀐다. 색만으로 이유를 알릴 수는 없으니 넘었을 때의 이유 문구를 호출부가 옆에 함께 둔다.
// role은 주지 않는다 - 키 입력마다 바뀌는 글을 화면 읽기 프로그램이 매번 읽지 않도록, 입력칸의
// aria-describedby로만 이어 포커스할 때 읽히게 한다.
/** 길이 제한이 있는 입력칸 아래에 지금 글자 수와 가장 긴 길이를 보여요. */
export function CharacterCount({ current, max, suffix, id, className }: CharacterCountProps) {
  const isOver = current > max;

  // 글자 크기와 색은 부품 토큰(character-count.tokens.json)의 CHARACTER_COUNT_RECIPE, 여기에는 숫자 폭 맞춤과 줄바꿈 막기만 둔다
  return (
    <p
      id={id}
      className={cn(
        'tabular-nums whitespace-nowrap',
        CHARACTER_COUNT_RECIPE.base,
        CHARACTER_COUNT_RECIPE.variant[isOver ? 'over' : 'default'],
        className
      )}
    >
      {commaizeNumber(current)} / {commaizeNumber(max)}
      {suffix}
    </p>
  );
}
