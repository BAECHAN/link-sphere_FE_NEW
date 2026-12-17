import { cn } from '@baechan/ui/lib/tailwind/utils';
import { CARD_RECIPE } from '@baechan/ui/recipes/card.recipe.gen';
import { forwardRef } from 'react';

// 부위마다의 색·테두리·모서리·그림자·여백·간격·글자는 부품 토큰(card.tokens.json)의 CARD_RECIPE가 갖는다. 여기에는 세로 배치,
// 머리의 격자와 컨테이너 이름, 머리·바닥에 구분선 클래스가 붙었을 때의 여백, 바닥의 가로 배치, 동작 칸의 자리만 둔다
// (docs/DESIGN-SYSTEM.md §5 "부품 토큰")
const Card = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col', CARD_RECIPE.root.base, className)} {...props} />
  )
);

Card.displayName = 'Card';

const CardHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-header"
      className={cn(
        '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6',
        CARD_RECIPE.header.base,
        className
      )}
      {...props}
    />
  )
);

CardHeader.displayName = 'CardHeader';

const CardTitle = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-title"
      className={cn(CARD_RECIPE.title.base, className)}
      {...props}
    />
  )
);

CardTitle.displayName = 'CardTitle';

const CardDescription = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-description"
      className={cn(CARD_RECIPE.description.base, className)}
      {...props}
    />
  )
);

CardDescription.displayName = 'CardDescription';

const CardAction = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-action"
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  )
);

CardAction.displayName = 'CardAction';

const CardContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-content"
      className={cn(CARD_RECIPE.content.base, className)}
      {...props}
    />
  )
);

CardContent.displayName = 'CardContent';

const CardFooter = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn('flex items-center [.border-t]:pt-6', CARD_RECIPE.footer.base, className)}
      {...props}
    />
  )
);

CardFooter.displayName = 'CardFooter';

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
