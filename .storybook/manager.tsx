// 이 파일은 Storybook이 예전 JSX 방식으로 묶어 React가 이 자리에 있어야 한다
import React from 'react';
import { addons } from 'storybook/manager-api';
import { readListLabel } from '../scripts/lib/story-status.js';

/**
 * 왼쪽 목록에서 시험 중이거나 없앨 부품의 이름 뒤에 상태를 붙인다. 상태의 뜻과 여기에도 두기로 한 이유는
 * docs/DESIGN-SYSTEM-PRINCIPLES.md §4.
 */
addons.setConfig({
  sidebar: {
    renderLabel: (item) => {
      // 부품 아래의 스토리와 문서에도 같은 태그가 있다. 줄마다 되풀이하지 않고 부품 이름에만 붙인다
      const listLabel = item.type === 'component' ? readListLabel(item.tags) : null;

      if (!listLabel) {
        return item.name;
      }

      return (
        <React.Fragment>
          {item.name}{' '}
          {/* 색을 적지 않고 줄의 글자색을 물려받아, Storybook 테마와 강조된 줄에서도 이름과 같은 색으로 보인다 */}
          <span
            style={{
              border: '1px solid currentColor',
              borderRadius: 999,
              fontSize: 11,
              marginLeft: 4,
              padding: '0 6px',
              whiteSpace: 'nowrap',
            }}
          >
            {listLabel}
          </span>
        </React.Fragment>
      );
    },
  },
});
