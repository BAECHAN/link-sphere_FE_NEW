import { Unstyled, useOf } from '@storybook/addon-docs/blocks';
import { useTheme } from 'storybook/theming';
import { Badge } from '@baechan/ui/atoms/badge';

/**
 * 부품 문서의 제목 아래에 두는 상태 배지. 상태는 스토리의 태그에서 읽으므로 문서마다 따로 적지 않는다.
 * 상태의 뜻과 여기 두기로 한 이유는 docs/DESIGN-SYSTEM-PRINCIPLES.md §4.
 */
export function ComponentStatus() {
  const { preparedMeta } = useOf('meta', ['meta']);
  // 문서 페이지의 바탕은 다크 토글과 상관없이 흰색이다. 우리 글자 색을 물려받으면 다크에서 흰 바탕에 흰 글자가 된다
  const { color } = useTheme();

  if (!preparedMeta.tags.includes('experimental')) {
    return null;
  }

  return (
    <Unstyled>
      <div className="mb-4 flex items-center gap-2">
        <Badge variant="secondary">Experimental</Badge>
        <span className="text-sm" style={{ color: color.defaultText }}>
          0.x 동안에는 속성과 모양이 바뀔 수 있어요.
        </span>
      </div>
    </Unstyled>
  );
}
