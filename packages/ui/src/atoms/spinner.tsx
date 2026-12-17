import { forwardRef } from 'react';
import { Loader2Icon } from 'lucide-react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { SPINNER_RECIPE } from '@baechan/ui/recipes/spinner.recipe.gen';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

const Spinner = forwardRef<SVGSVGElement, React.ComponentPropsWithoutRef<'svg'>>(
  ({ className, ...props }, ref) => {
    const uiTexts = useUiTexts();

    return (
      <Loader2Icon
        ref={ref}
        role="status"
        aria-label={uiTexts.spinner.label}
        // 기본 크기는 부품 토큰(spinner.tokens.json)의 SPINNER_RECIPE, 여기에는 도는 움직임만 둔다
        className={cn(SPINNER_RECIPE.base, 'animate-spin', className)}
        {...props}
      />
    );
  }
);

Spinner.displayName = 'Spinner';

export { Spinner };
