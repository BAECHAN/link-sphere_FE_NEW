# @baechan/ui

React와 Tailwind CSS v4로 만든 공용 UI 부품입니다. 버튼·입력·대화창 같은 부품과 그 부품이 쓰는 디자인 토큰(색·글자·간격 값)이
들어 있습니다.

- 부품 보기: [Storybook](https://baechan.github.io/link-sphere_FE_NEW/storybook/)
- 토큰 값: [DESIGN-TOKENS.md](https://github.com/BAECHAN/link-sphere_FE_NEW/blob/main/docs/DESIGN-TOKENS.md)

> **아직 npm에 올리지 않았습니다.** 아래 설치 명령은 첫 버전을 올린 뒤부터 쓸 수 있습니다.

## 상태: Experimental

지금은 모든 부품이 `Experimental`입니다. 쓸 수는 있지만 안정됐다고 약속하기 전이라는 뜻입니다.

- **0.x 동안에는 부 버전(0.1 → 0.2)에서 속성·모양·import 경로가 바뀔 수 있습니다.** `^0.1.0`처럼 적으면 0.2로 저절로 올라가지
  않습니다.
- 1.0.0부터는 쓰는 쪽 코드를 깨는 변경을 주 버전에서만 합니다.

## 필요한 것

| 항목           | 조건                                                                    |
| -------------- | ----------------------------------------------------------------------- |
| React          | 18 이상                                                                 |
| Tailwind CSS   | v4. 부품의 CSS는 쓰는 프로젝트의 Tailwind가 만듭니다                    |
| 모듈 형식      | ESM만 들어 있습니다                                                     |
| TypeScript     | `moduleResolution`이 `bundler`, `node16`, `nodenext` 가운데 하나        |
| 함께 설치할 것 | `react-hook-form`(폼 부품), `next-themes`(`Toaster`의 밝은·어두운 테마) |

`react-hook-form`과 `next-themes`는 쓰는 프로젝트와 부품이 같은 한 벌을 읽어야 해서 따로 설치합니다.

## 설치

```bash
pnpm add @baechan/ui react-hook-form next-themes
```

### 1. CSS 한 줄

Tailwind를 가져오는 CSS 파일에서 바로 다음 줄에 둡니다. 토큰과 열림·닫힘 애니메이션이 함께 오고, Tailwind에 패키지 경로를 따로
등록하지 않아도 됩니다.

```css
@import 'tailwindcss';
@import '@baechan/ui/styles.css';
```

### 2. Provider

앱의 맨 위에 한 번 둡니다.

```tsx
'use client'; // Next.js(App Router)에서만 필요합니다

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@baechan/ui/atoms/sonner';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { KO_UI_TEXTS } from '@baechan/ui/texts/ko-ui-texts';
import { UiTextsProvider } from '@baechan/ui/texts/UiTextsProvider';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <UiTextsProvider texts={KO_UI_TEXTS}>
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </UiTextsProvider>
    </ThemeProvider>
  );
}
```

- **`UiTextsProvider`는 꼭 필요합니다.** "닫기"처럼 부품이 스스로 보여 주는 글자를 여기서 받습니다. 없으면 글자가 필요한 부품이
  오류를 냅니다. 한국어 묶음 `KO_UI_TEXTS`를 넘기거나, `@baechan/ui/texts/ui-texts`의 `UiTexts` 타입에 맞춰 직접 적습니다.
- **어두운 테마**는 `<html>`에 `dark` 클래스가 있을 때 켜집니다. 위의 `attribute="class"`가 그 클래스를 붙입니다.

### 3. 부품 쓰기

부품마다 자기 경로에서 가져옵니다. 한꺼번에 모아 내보내는 진입점(`@baechan/ui`)은 없습니다.

```tsx
import { Button } from '@baechan/ui/atoms/button';

export function SaveButton() {
  return <Button variant="outline">저장</Button>;
}
```

| 경로                     | 들어 있는 것                                               |
| ------------------------ | ---------------------------------------------------------- |
| `@baechan/ui/atoms/*`    | 버튼·입력·대화창처럼 가장 작은 부품                        |
| `@baechan/ui/elements/*` | 검색 입력·폼 필드·확인 창처럼 작은 부품을 엮은 것          |
| `@baechan/ui/layouts/*`  | 로그인·오류 화면의 틀                                      |
| `@baechan/ui/lib/*`      | 토스트 호출(`lib/toast/toast`), 클래스 합치기 등 보조 함수 |
| `@baechan/ui/tokens`     | 토큰 이름과 값                                             |

## Next.js(App Router)에서

- `next.config`에 `transpilePackages`를 적지 않아도 됩니다.
- 부품 파일에 `'use client'`가 붙어 있어 서버 컴포넌트에서 바로 그릴 수 있습니다. `onClick` 같은 함수를 넘기는 곳은 클라이언트
  컴포넌트여야 합니다.
- 위 2번의 `Providers`는 클라이언트 파일에 둡니다. 문구 묶음에 함수가 들어 있어 서버 컴포넌트에서 넘길 수 없습니다.
- `next-themes`가 `<html>`의 클래스를 바꾸므로 `<html suppressHydrationWarning>`을 적습니다.
- 서버에서 미리 그린 화면에서 이미지가 아주 빨리 실패하면 `LinkThumbnail`이 안내 아이콘 대신 깨진 이미지를 남길 수 있습니다.

동작하는 예제는 저장소의 [examples/next](https://github.com/BAECHAN/link-sphere_FE_NEW/tree/main/examples/next)에 있습니다.
