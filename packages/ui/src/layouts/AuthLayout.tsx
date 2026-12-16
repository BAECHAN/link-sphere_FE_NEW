import { ReactNode } from 'react';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

export interface AuthLayoutProps {
  /** 화면 가운데에 놓을 내용이에요. */
  children: ReactNode;
}

/** 로그인이나 가입처럼 내용 하나만 있는 화면을 가운데에 놓아요. */
export function AuthLayout({ children }: Readonly<AuthLayoutProps>) {
  const uiTexts = useUiTexts();

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-bg-layer-basement p-4"
      aria-label={uiTexts.authLayout.root}
    >
      <div className="w-full max-w-480" aria-label={uiTexts.authLayout.content}>
        {children}
      </div>
    </div>
  );
}
