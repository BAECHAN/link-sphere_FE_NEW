import { Button } from '@baechan/ui/atoms/button';
import { TooltipWrapper } from '@baechan/ui/elements/TooltipWrapper';

import { Showcase } from './showcase';

// 서버 컴포넌트다. 패키지 부품은 포장본에 'use client'가 붙어 있어 훅을 쓰는 것(TooltipWrapper)도 여기서 바로 그린다.
// 이벤트 함수를 넘기거나 이 앱이 훅을 쓰는 예는 클라이언트 경계(Showcase) 아래에 둔다
export default function Page() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 p-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-screen-title">@baechan/ui 예제 (Next.js + React 19)</h1>
        <p className="text-sm text-fg-neutral-muted">
          저장소 안 공용 UI 패키지를 다른 앱에서 그려 보는 화면이다.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-section-title">서버 컴포넌트에서 그린 부품</h2>
        <div className="flex gap-2">
          <Button variant="outline">서버에서 그림</Button>
          <TooltipWrapper content="훅을 쓰는 부품도 서버 컴포넌트에서 그린다" disabled>
            <Button variant="outline" disabled>
              이유가 있는 비활성 버튼
            </Button>
          </TooltipWrapper>
        </div>
      </section>

      <Showcase />
    </main>
  );
}
