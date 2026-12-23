import { Unstyled, useOf } from '@storybook/addon-docs/blocks';
import { useTheme } from 'storybook/theming';
import { Badge } from '@baechan/ui/atoms/badge';
import { STATUS_INFO, STATUS_TAGS } from '../scripts/lib/story-status.js';

const BADGE_PROPS = {
  experimental: { variant: 'outline' },
  ready: { variant: 'secondary' },
  deprecated: { variant: 'default', tone: 'critical' },
} as const;

/**
 * 부품 문서의 제목 아래에 두는 상태 배지. 상태는 스토리의 태그에서 읽으므로 문서마다 따로 적지 않는다.
 * 상태의 뜻과 여기 두기로 한 이유는 docs/DESIGN-SYSTEM-PRINCIPLES.md §4.
 */
export function ComponentStatus() {
  const { preparedMeta } = useOf('meta', ['meta']);
  // 문서 페이지의 바탕은 다크 토글과 상관없이 흰색이다. 우리 글자 색을 물려받으면 다크에서 흰 바탕에 흰 글자가 된다
  const { color } = useTheme();
  const status = STATUS_TAGS.find((tag) => preparedMeta.tags.includes(tag));

  if (!status) {
    return null;
  }

  return (
    <Unstyled>
      <div className="mb-4 flex items-center gap-2">
        {/* 배지는 테마 바탕 위에 놓이는 것으로 만든 색이다. 바탕을 깔지 않으면 다크에서 흰 페이지에 흰 글자가 된다 */}
        <span className="inline-flex rounded-full bg-bg-layer-default">
          <Badge {...BADGE_PROPS[status]}>{STATUS_INFO[status].label}</Badge>
        </span>
        <span className="text-sm" style={{ color: color.defaultText }}>
          {STATUS_INFO[status].description}
        </span>
      </div>
    </Unstyled>
  );
}
