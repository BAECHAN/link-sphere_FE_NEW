# @baechan/ui

React와 Tailwind CSS v4로 만든 공용 UI 부품입니다. 버튼·입력·대화창 같은 부품과 그 부품이 쓰는 디자인 토큰(색·글자·간격 값)이
들어 있습니다.

- 부품 보기: [Storybook](https://baechan.github.io/link-sphere_FE_NEW/storybook/)
- 토큰 값: [DESIGN-TOKENS.md](https://github.com/BAECHAN/link-sphere_FE_NEW/blob/main/docs/DESIGN-TOKENS.md)

## 버전 약속

1.0.0부터 지킵니다. `^1.0.0`처럼 적으면 쓰는 쪽에서 고칠 것이 있는 변경은 저절로 들어오지 않습니다.

| 버전                   | 바뀌는 것                                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 주 버전(1 → 2)         | 쓰는 쪽에서 고칠 것이 생기는 변경(속성이나 import 경로를 없애거나 이름을 바꾸는 것 등), 색·간격·크기 같은 겉모습 변경 |
| 부 버전(1.0 → 1.1)     | 새 부품, 새 속성, 새 경로                                                                                             |
| 수 버전(1.0.0 → 1.0.1) | 버그 수정. 쓰는 쪽에서 고칠 것이 없습니다                                                                             |

- **잘못을 바로잡는 겉모습 변경은 예외입니다.** 글자와 바탕의 대비가 모자란 것처럼 잘못된 모양은 주 버전을 기다리지 않고 수 버전에서 고칩니다.
- **`Experimental` 부품은 이 약속에서 빠집니다.** 부 버전에서도 이름과 모양이 바뀌거나 없어질 수 있습니다. 상태는 Storybook의 부품 문서 제목 아래에 있습니다.
- **없앨 부품과 속성은 먼저 알립니다.** 부 버전에서 `@deprecated`로 표시하고 대신 쓸 것을 적은 뒤, 다음 주 버전에서 없앱니다.
- 가져올 수 있는 경로는 [3. 부품 쓰기](#3-부품-쓰기)의 표가 전부입니다.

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

| 경로                                  | 들어 있는 것                                      |
| ------------------------------------- | ------------------------------------------------- |
| `@baechan/ui/atoms/*`                 | 버튼·입력·대화창처럼 가장 작은 부품               |
| `@baechan/ui/elements/*`              | 검색 입력·폼 필드·확인 창처럼 작은 부품을 엮은 것 |
| `@baechan/ui/layouts/*`               | 로그인·오류 화면의 틀                             |
| `@baechan/ui/lib/toast/toast`         | 토스트를 띄우는 함수 `toast`                      |
| `@baechan/ui/lib/tailwind/utils`      | 클래스를 합치는 함수 `cn`                         |
| `@baechan/ui/lib/types/select-option` | 선택지의 타입 `SelectOptionType`                  |
| `@baechan/ui/texts/*`                 | 부품이 스스로 보여 주는 글자의 묶음과 Provider    |
| `@baechan/ui/tokens`                  | 토큰 이름과 값                                    |
| `@baechan/ui/styles.css`              | 토큰과 애니메이션 CSS                             |

## AI 도구에 알려 주기

부품마다 언제 쓰는지, 예제, 접근성 안내, 속성을 적은 글이 패키지 안에 있습니다. AI 도구가 작업을 시작할 때 읽는 프로젝트
안내문(`AGENTS.md`, Claude Code는 `CLAUDE.md`)에 아래를 붙여 넣으면 새로 만들기 전에 맞는 부품부터 찾습니다.

```md
## UI 부품 (@baechan/ui)

화면을 만들거나 고치기 전에 `node_modules/@baechan/ui/dist/docs/llms.txt`에서 맞는 부품을 찾고, 그 부품의 문서를 읽은 뒤에 쓴다.
맞는 부품이 있으면 새로 만들지 않는다.
```

설치하기 전에는 [공개 주소](https://baechan.github.io/link-sphere_FE_NEW/ui/llms.txt)에서 같은 글을 볼 수 있습니다. 저장소 최신
기준이라 설치한 버전과 다를 수 있습니다.

## Next.js(App Router)에서

- `next.config`에 `transpilePackages`를 적지 않아도 됩니다.
- 부품 파일에 `'use client'`가 붙어 있어 서버 컴포넌트에서 바로 그릴 수 있습니다. `onClick` 같은 함수를 넘기는 곳은 클라이언트
  컴포넌트여야 합니다.
- 위 2번의 `Providers`는 클라이언트 파일에 둡니다. 문구 묶음에 함수가 들어 있어 서버 컴포넌트에서 넘길 수 없습니다.
- `next-themes`가 `<html>`의 클래스를 바꾸므로 `<html suppressHydrationWarning>`을 적습니다.
- 서버에서 미리 그린 화면에서 이미지가 아주 빨리 실패하면 `LinkThumbnail`이 안내 아이콘 대신 깨진 이미지를 남길 수 있습니다.

동작하는 예제는 저장소의 [examples/next](https://github.com/BAECHAN/link-sphere_FE_NEW/tree/main/examples/next)에 있습니다.
