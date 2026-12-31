import type { Locator, Page } from '@playwright/test';

/**
 * 폴더를 여는 버튼(사이드바의 줄, 폰의 폴더 카드). 옆의 ⋮도 이름에 폴더 이름이 들어 있어("개발 폴더 메뉴") 이름만으로
 * 찾으면 둘이 잡힌다. ⋮는 아이콘뿐이라 화면에 보이는 글자로 가른다.
 */
export function folderRow(scope: Page | Locator, folderName: string): Locator {
  return scope.getByRole('button', { name: folderName }).filter({ hasText: folderName });
}
