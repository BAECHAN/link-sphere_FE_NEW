import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge, type BadgeProps } from '@baechan/ui/atoms/badge';

const TONES = ['positive', 'warning', 'critical', 'informative'] as const;

function renderBadgeClasses(props: BadgeProps) {
  const { unmount } = render(<Badge {...props}>상태</Badge>);
  const classes = screen.getByText('상태').className.split(' ');

  unmount();

  return classes;
}

/** 바탕·글자·테두리의 의미 색 클래스만 남긴다 */
function pickColors(classes: string[]) {
  return classes.filter((name) =>
    /^(dark:)?(bg-bg|text-fg|border-stroke|border-transparent)/.test(name)
  );
}

describe('Badge의 tone', () => {
  it.each(TONES)('%s: 모양마다 그 뜻의 색만 남는다', (tone) => {
    expect(pickColors(renderBadgeClasses({ tone }))).toEqual([
      'border-transparent',
      `bg-bg-${tone}-solid`,
      `text-fg-on-${tone}-solid`,
    ]);
    expect(pickColors(renderBadgeClasses({ variant: 'secondary', tone }))).toEqual([
      'border-transparent',
      `bg-bg-${tone}-weak`,
      `text-fg-${tone}-contrast`,
    ]);
    expect(pickColors(renderBadgeClasses({ variant: 'outline', tone }))).toEqual([
      `border-stroke-${tone}-solid/45`,
      `text-fg-${tone}-contrast`,
    ]);
  });

  it('적지 않으면 종류의 색을 그대로 쓴다', () => {
    expect(pickColors(renderBadgeClasses({}))).toEqual([
      'border-transparent',
      'bg-bg-brand-solid',
      'text-fg-on-brand-solid',
    ]);
    expect(pickColors(renderBadgeClasses({ variant: 'secondary' }))).toEqual([
      'border-transparent',
      'bg-bg-neutral-weak',
      'text-fg-neutral',
    ]);
    expect(pickColors(renderBadgeClasses({ variant: 'outline' }))).toEqual(['text-fg-neutral']);
  });

  it('없앨 예정인 destructive는 tone을 함께 적어도 그대로다', () => {
    expect(renderBadgeClasses({ variant: 'destructive', tone: 'positive' })).toEqual(
      renderBadgeClasses({ variant: 'destructive' })
    );
  });

  it('쓰는 쪽이 준 색이 tone보다 앞선다', () => {
    expect(
      pickColors(renderBadgeClasses({ tone: 'positive', className: 'bg-bg-neutral-weak' }))
    ).toContain('bg-bg-neutral-weak');
    expect(
      pickColors(renderBadgeClasses({ tone: 'positive', className: 'bg-bg-neutral-weak' }))
    ).not.toContain('bg-bg-positive-solid');
  });
});
