import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { AuthLayout } from '@baechan/ui/layouts/AuthLayout';

describe('AuthLayout', () => {
  // 역할이 없는 요소의 aria-label은 읽히지 않는다(https://www.w3.org/TR/wai-aria-1.2/#namefromprohibited)
  it('문구 묶음 없이 그려지고, 역할 없는 요소에 이름표를 붙이지 않는다', () => {
    const { container } = render(<AuthLayout>내용</AuthLayout>);

    expect(container).toHaveTextContent('내용');
    expect(container.querySelector('[aria-label]')).toBeNull();
  });
});
