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
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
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
- **위 예시는 늘 밝은 테마입니다.** 앱의 화면도 어두운 테마를 갖췄다면 `defaultTheme="system" enableSystem`으로 바꿉니다. 컴퓨터
  설정에 따라 `<html>`에 `dark` 클래스가 붙고 부품이 어두워집니다. 갖추지 않은 앱에서 켜면 바탕은 밝은데 글자만 밝아져 안 보일 수
  있습니다.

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
| `@baechan/ui/lib/toast/NoticeToast`   | 제목과 설명을 나눠 알리는 함수 `showNoticeToast`  |
| `@baechan/ui/lib/tailwind/utils`      | 클래스를 합치는 함수 `cn`                         |
| `@baechan/ui/lib/types/select-option` | 선택지의 타입 `SelectOptionType`                  |
| `@baechan/ui/lib/text/sentence`       | 문구를 문장으로 나누는 함수 `splitSentences`      |
| `@baechan/ui/texts/*`                 | 부품이 스스로 보여 주는 글자의 묶음과 Provider    |
| `@baechan/ui/tokens`                  | 토큰 이름과 값                                    |
| `@baechan/ui/styles.css`              | 토큰과 애니메이션 CSS                             |

### 4. 앱에 맞추기

**포인트 색**은 CSS 변수 네 개로 바꿉니다. 위 1번의 `@import` 아래에 적습니다.

```css
:root {
  --bui-color-bg-brand-solid: #1d4ed8; /* 주 버튼처럼 채운 바탕 */
  --bui-color-fg-on-brand-solid: #ffffff; /* 그 바탕 위의 글자 */
  --bui-color-fg-brand: #1d4ed8; /* 링크와 선택된 메뉴의 글자 */
  --bui-color-stroke-brand-solid: #1d4ed8; /* 강조하는 테두리 */
}
```

- 바탕과 그 위 글자의 대비는 4.5 이상이어야 합니다. 부품이 대신 확인해 주지 않습니다.
- 어두운 테마도 쓴다면 `.dark`에도 네 개를 적습니다. 적지 않으면 어두운 테마에서도 `:root`의 색이 쓰입니다.

**부품이 보여 주는 글자**는 한국어 묶음에서 바꿀 것만 덮어씁니다. 컴포넌트 밖에 두고 `UiTextsProvider`의 `texts`로 넘깁니다.

```tsx
import { KO_UI_TEXTS } from '@baechan/ui/texts/ko-ui-texts';
import type { UiTexts } from '@baechan/ui/texts/ui-texts';

const UI_TEXTS: UiTexts = {
  ...KO_UI_TEXTS,
  backToTopButton: { ...KO_UI_TEXTS.backToTopButton, label: '처음으로' },
};
```

- 어느 글자가 어느 자리인지는 `@baechan/ui/texts/ui-texts`의 `UiTexts` 타입에 있습니다. 여기서 바꾸면 그 글자를 쓰는 부품이 모두
  바뀝니다. 예를 들어 `input.clear`는 지우기 버튼이 있는 입력칸 전부의 글자입니다.
- 예시처럼 `: UiTexts`를 적어 두면 잘못 적은 자리를 타입 검사가 잡습니다. 빼면 오류 없이 원래 글자가 그대로 나옵니다.

**색 이름**은 `bg-bg-neutral-muted`, `text-fg-critical`처럼 정해진 것만 있습니다. 없는 이름을 적으면 오류 없이 색만 빠집니다. 전체
목록은 패키지 안의 `node_modules/@baechan/ui/dist/docs/colors.md`와
[공개 주소](https://baechan.github.io/link-sphere_FE_NEW/ui/colors.md)에 있습니다.

### 5. 이미 Radix를 쓰고 있다면

창·메뉴·고르기 상자는 [Radix](https://www.radix-ui.com/primitives)로 만들었습니다. 프로젝트에 옛 버전의 Radix가 묶여 있으면 같은
모듈이 여러 벌 깔려 **창 안의 메뉴가 열리지 않거나 화면이 눌리지 않을 수 있습니다.** 설치한 뒤 확인합니다.

```bash
npm ls @radix-ui/react-dismissable-layer   # pnpm은 pnpm why
```

버전이 둘 이상 나오면 프로젝트가 직접 설치한 Radix 패키지를 최신으로 올립니다(예: `npm install @radix-ui/react-dialog@latest`).
npm에서는 버전이 같아도 `deduped` 표시가 없는 줄이 둘 이상이면 여러 벌입니다.

## 용량

Provider를 모두 연결하면 브라우저가 받는 자바스크립트가 40KB쯤(gzip) 늘어납니다.

| 차례로 더한 것                    | 늘어난 양 | 들어오는 것                                                       |
| --------------------------------- | --------- | ----------------------------------------------------------------- |
| `UiTextsProvider`와 `KO_UI_TEXTS` | 0.7KB     | 부품이 보여 주는 글자                                             |
| `TooltipProvider`                 | 28.2KB    | Radix의 말풍선, 자리를 계산하는 Floating UI, 클래스를 합치는 `cn` |
| `Toaster`                         | 10.2KB    | 토스트(sonner)                                                    |
| `ThemeProvider`(`next-themes`)    | 0.8KB     | 테마 전환                                                         |
| 합계                              | 39.9KB    |                                                                   |

- **대부분은 한 번만 냅니다.** 여러 부품이 같은 코드를 함께 쓰기 때문입니다. Provider를 모두 연결한 화면에 `Button`을 더했을 때는
  1.7KB만 늘었습니다.
- **이미 다른 부품 묶음을 쓰는 프로젝트는 두 묶음을 함께 받습니다.** 겹치는 부품을 이쪽으로 옮기고 쓰지 않게 된 묶음을 지우면
  그만큼 줄어듭니다.
- 말풍선과 토스트를 쓰지 않으면 `TooltipProvider`와 `Toaster`를 빼도 됩니다. `TooltipWrapper`는 둘 다 필요합니다.

잰 방법(2026-12-19): [examples/next](https://github.com/BAECHAN/link-sphere_FE_NEW/tree/main/examples/next)(Next.js 16, React 19)의
화면을 글자 한 줄로 바꾸고 Provider를 하나씩 더해 운영용으로 빌드한 뒤, 브라우저가 받은 스크립트 본문의 gzip 크기를 더했습니다.
조건마다 세 번 재서 모두 같았습니다. 1KB는 1,000바이트입니다. 번들러와 이미 쓰는 라이브러리에 따라 달라집니다.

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
