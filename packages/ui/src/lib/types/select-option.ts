/** 선택 부품의 항목 하나. 앱 공용 타입(src/shared/types/common.type.ts)에서 옮겼다(3a단계 PR 2) */
export type SelectOptionType<T = unknown> = {
  label: string;
  value: string;
} & T;
