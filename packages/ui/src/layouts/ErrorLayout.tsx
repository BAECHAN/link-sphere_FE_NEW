import { ReactNode } from 'react';

import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

export interface ErrorLayoutProps {
  /** 가장 크게 보일 제목이에요. 화면의 `<h1>`이 돼요. */
  title: string;
  /** 제목 아래의 설명이에요. */
  description?: string;
  /** 설명과 `homeAction` 사이에 둘 내용이에요. */
  children?: ReactNode;
  // 어디로 어떻게 이동할지는 쓰는 쪽이 정한다 - 이 부품은 라우터를 import하지 않는다. 이동은 버튼 onClick이 아니라 링크로
  // 넘긴다(https://www.w3.org/WAI/ARIA/apg/patterns/link/ - 네이티브 <a href> 권장). 라우터 밖에서도 뜨는
  // 화면(`AppErrorFallback`)처럼 링크를 쓸 수 없을 때만 onClick 버튼을 넘긴다.
  /** 맨 아래에 둘 동작이에요. 홈으로 가는 링크를 버튼 모양으로 넣어요. */
  homeAction?: ReactNode;
}

/** 찾을 수 없는 화면이나 서버 오류처럼 화면 전체가 오류일 때의 배치예요. */
export function ErrorLayout({ title, description, children, homeAction }: ErrorLayoutProps) {
  const uiTexts = useUiTexts();

  return (
    <div
      aria-label={uiTexts.errorLayout.root}
      className="min-h-screen flex items-center justify-center bg-bg-layer-basement p-4"
    >
      <div aria-label={uiTexts.errorLayout.content} className="w-full max-w-480 text-center">
        <h1 className="text-display-title text-fg-neutral mb-4">{title}</h1>
        {description && <p className="text-xl text-fg-neutral-muted mb-8">{description}</p>}
        {children && <div aria-label={uiTexts.errorLayout.detail}>{children}</div>}
        {homeAction}
      </div>
    </div>
  );
}
