import type { CardGridSpec } from '@/shared/hooks/useWindowGridVirtualizer';

/**
 * 북마크 한 줄 목록(PostRow)의 치수. 폭이 넓어도 한 열(maxColumns)이라 minColumnWidth는 쓰이지 않는
 * 값이지만, 0이면 폭이 아직 0일 때 열 수가 NaN이 돼 1로 둔다. 줄 사이는 간격 대신 줄마다 그은 아래 선으로 나눈다.
 * rowHeightEstimate는 e2e/post-row.cases.ts가 재는 줄 높이다. 실제 높이는 measureElement가 곧 보정한다.
 */
export const POST_ROW_GRID: CardGridSpec = {
  className: 'grid',
  minColumnWidth: 1,
  maxColumns: 1,
  rowGap: [{ minWidthRem: 0, gap: 0 }],
  rowHeightEstimate: { 1: 105 },
};
