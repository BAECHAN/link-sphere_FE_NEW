import * as React from 'react';

import { Branch as DismissableLayerBranch } from '@radix-ui/react-dismissable-layer';
import { useTheme } from 'next-themes';
import { Toaster as Sonner } from 'sonner';

import { SONNER_RECIPE } from '@baechan/ui/recipes/sonner.recipe.gen';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

type ToasterProps = React.ComponentProps<typeof Sonner>;

// 토스트의 색은 sonner가 자기 CSS에서 읽는 변수로 정한다. 그 변수의 값은 부품 토큰
// (packages/ui/tokens/components/sonner.tokens.json)에서 만든 SONNER_RECIPE.vars가 갖는다 - 의미 색을 바꾸면 토스트도 따라 바뀐다.
// 기본·로딩 토스트와 토스트 안 버튼은 normal 변수 셋을, 종류 토스트(richColors)는 종류별 변수를 읽는다.
// sonner가 문서화하지 않은 변수 이름이라 sonner를 올리면 색을 다시 확인한다
// (docs/DESIGN-SYSTEM.md §5 "부품 토큰", docs/DECISIONS.md 2026-11-30 "토스트 바탕")
const COLOR_VARS = SONNER_RECIPE.vars as React.CSSProperties;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme();
  const uiTexts = useUiTexts();

  // Radix 모달·확인창·메뉴는 열려 있는 동안 body에 pointer-events: none을 걸어, Radix 밖인 sonner 토스트는 모달 위에
  // 보이면서도 눌리지 않았다. pointer-events-auto로 되살리고, Branch로 등록해 토스트 안 클릭·포커스가 "모달 바깥"으로
  // 잡혀 모달이 닫히지 않게 한다 - Radix 자체 Toast의 viewport와 같은 장치다(docs/DECISIONS.md 2026-11-17)
  return (
    <DismissableLayerBranch>
      <Sonner
        theme={theme as ToasterProps['theme']}
        // sonner가 층(@layer) 밖 CSS로 초점 선을 끄고 회색 그림자를 그려, 토큰 CSS의 초점 선(docs/DESIGN-SYSTEM.md §5 "키보드
        // 초점 표시")이 진다. 토스트 상자와 그 안의 버튼에 important로 되살리고, 상자는 떠 있는 그림자를 그대로 둔다
        className="toaster group pointer-events-auto **:focus-visible:outline-2! **:focus-visible:outline-stroke-focus-ring! *:focus-visible:shadow-s4! [&_button:focus-visible]:shadow-none!"
        position="top-center"
        richColors
        closeButton
        containerAriaLabel={uiTexts.toaster.region}
        offset={{ bottom: 'var(--toast-offset-bottom)' }}
        mobileOffset={{ bottom: 'var(--toast-offset-bottom)' }}
        // sonner CSS가 layer 밖에서 [data-sonner-toaster]에 시스템 글꼴을 직접 지정해 body의 Pretendard 상속을
        // 끊는다 — @layer utilities 안인 `font-sans` 클래스로는 못 이겨 인라인 스타일로 상속을 되살린다.
        // 색도 같은 이유로 클래스가 아니라 sonner가 읽는 변수를 여기서 덮는다(색 클래스는 걸리지 않아 두지 않는다).
        // 아래 클래스 가운데 그림자, 간격, 닫기 버튼의 테두리 없앰·투명 바탕도 같은 이유로 걸리지 않는데, 지울지는 따로 정한다
        // (docs/DESIGN-SYSTEM.md §11)
        style={{ fontFamily: 'inherit', ...COLOR_VARS }}
        toastOptions={{
          closeButtonAriaLabel: uiTexts.common.close,
          classNames: {
            toast: 'group toast group-[.toaster]:shadow-s4 flex items-center gap-2',
            closeButton:
              'group-[.toast]:!relative group-[.toast]:!left-auto group-[.toast]:!top-auto group-[.toast]:!transform-none group-[.toast]:ml-auto group-[.toast]:order-last group-[.toast]:static group-[.toast]:border-none group-[.toast]:bg-transparent',
          },
        }}
        {...props}
      />
    </DismissableLayerBranch>
  );
};

export { Toaster };
