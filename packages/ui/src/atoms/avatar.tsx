import * as AvatarPrimitive from '@radix-ui/react-avatar';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { AVATAR_RECIPE } from '@baechan/ui/recipes/avatar.recipe.gen';
import { forwardRef } from 'react';

// 기본 크기와 대체 칸의 바탕은 부품 토큰(avatar.tokens.json)의 AVATAR_RECIPE가 갖는다. 여기에는 배치(자리 기준, flex), 둥근 끝,
// 넘치는 그림 자르기, 줄어듦 막기, 그림의 비율과 채우기, 대체 칸의 채우기와 가운데 맞춤만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰")
const Avatar = forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex shrink-0 overflow-hidden rounded-full',
      AVATAR_RECIPE.root.base,
      className
    )}
    {...props}
  />
));

Avatar.displayName = AvatarPrimitive.Root.displayName;

interface AvatarImageProps extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image> {
  /** 사진 주소예요. 없거나 받지 못하면 `AvatarFallback`이 대신 보여요. */
  src?: string;
  /** 화면 낭독기가 읽을 사진 설명이에요. */
  alt?: string;
  /** 사진을 받는 상태가 바뀔 때 불려요. `loading`, `loaded`, `error` 가운데 하나를 받아요. */
  onLoadingStatusChange?: AvatarPrimitive.AvatarImageProps['onLoadingStatusChange'];
}

const AvatarImage = forwardRef<React.ElementRef<typeof AvatarPrimitive.Image>, AvatarImageProps>(
  ({ className, ...props }, ref) => (
    <AvatarPrimitive.Image
      ref={ref}
      className={cn('aspect-square size-full', className)}
      {...props}
    />
  )
);

AvatarImage.displayName = AvatarPrimitive.Image.displayName;

interface AvatarFallbackProps extends React.ComponentPropsWithoutRef<
  typeof AvatarPrimitive.Fallback
> {
  /** 이 시간(밀리초)이 지난 뒤에 보여요. 사진이 금방 오는 동안 글자가 깜빡이는 것을 막아요. */
  delayMs?: number;
}

const AvatarFallback = forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  AvatarFallbackProps
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      'flex size-full items-center justify-center rounded-full',
      AVATAR_RECIPE.fallback.base,
      className
    )}
    {...props}
  />
));

AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

export { Avatar, AvatarImage, AvatarFallback };
