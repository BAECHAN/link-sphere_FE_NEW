# @baechan/ui

## 2.1.0

### Minor Changes

- 2885243: 입력칸 아래에 안내나 오류 글을 한 줄로 보이는 `FieldMessage`를 더했습니다(`Experimental`).

  - `@baechan/ui/elements/FieldMessage`에서 가져옵니다. `variant`(`default`, `success`, `error`)로 색을, `size`(`default` 14px, `sm` 12px)로 글자 크기를 정합니다.
  - `FormField`와 `FormInput`처럼 react-hook-form에 묶인 부품 밖에서도 같은 모양의 글을 그릴 때 씁니다. 입력칸의 `aria-describedby`에 `id`를 이어 주세요.
  - `FormField`도 안에서 이 부품을 씁니다. 화면에 보이는 모습과 `id`는 그대로입니다.
  - `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.

- a802705: 제목과 설명을 나눠 알리는 토스트 `showNoticeToast`를 더했습니다(`Experimental`).

  - `@baechan/ui/lib/toast/NoticeToast`에서 가져옵니다. 한 줄로 끝나는 알림은 지금처럼 `toast`를 씁니다.
  - 종류는 `variant`(`error`·`warning`·`success`·`info`)로 고릅니다. 오류와 경고는 닫을 때까지 남고, 나머지는 잠시 뒤 사라집니다. `duration`으로 바꿀 수 있습니다.
  - `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.

- cba88dd: 여러 항목을 펼쳐 보이고 그 가운데 하나를 고르는 라디오 묶음 `FormRadioGroup`을 더했습니다(`Experimental`).

  - `@baechan/ui/elements/form/FormRadioGroup`에서 가져옵니다. `FormInput`처럼 react-hook-form과 이어지고, 값은 고른 항목의 `value` 하나입니다.
  - 항목마다 이름 아래의 설명(`description`)과, 고른 동안 바로 아래에 보일 내용(`content`)을 넣을 수 있습니다.
  - `columns={2}`로 한 줄에 둘씩 놓고, `hideLabel`로 묶음의 이름을 화면 낭독기에만 읽히게 합니다.
  - 토큰 CSS가 라디오를 감싼 `label`에도 손 모양 커서를 붙입니다. 막힌 라디오는 빼고, 직접 만든 라디오에도 적용됩니다.
  - `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.

- 723bf65: 버튼 옆에 작은 창을 펼치는 `Popover`를 더했습니다(`Experimental`).

  - `@baechan/ui/atoms/popover`에서 `Popover`, `PopoverTrigger`, `PopoverContent`를 가져옵니다. 안에는 링크, 입력, 글을 무엇이든 넣을 수 있습니다. 할 일을 고르는 목록이면 지금처럼 `DropdownMenu`를 씁니다.
  - Esc를 누르거나 바깥을 누르면 닫히고 초점이 버튼으로 돌아갑니다. 바깥을 누를 때 그 자리에 있던 것은 눌리지 않습니다.
  - 창의 이름은 `PopoverContent`에 `aria-label`이나 `aria-labelledby`로 적어 주세요.
  - 의존성 `@radix-ui/react-popover`가 늘어납니다.
  - `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.

- 3cb1a16: 여러 줄 입력칸 `FormTextarea`와 토스트의 두 번째 버튼을 더했습니다.

  - `@baechan/ui/elements/form/FormTextarea`에서 가져옵니다(`Experimental`). `FormInput`처럼 react-hook-form과 이어지고, `maxCount`를 주면 입력칸 아래 오른쪽에 글자 수를 보입니다. 앞뒤 공백은 빼고 세며, 넘게 적어도 자르지 않습니다.
  - `toast`에 `secondaryAction`을 넘기면 `action` 오른쪽에 두 번째 버튼이 놓입니다. 자리가 좁으면 두 버튼이 함께 아래 줄로 내려갑니다. 버튼이 하나이거나 없는 토스트는 그대로입니다.
  - `Experimental`인 `FormTextarea`는 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.

### Patch Changes

- 2eda803: 창이나 메뉴가 닫히는 동안 안쪽 버튼을 또 누르면 같은 동작이 두 번 실행되던 것을 고쳤습니다.

  - `Dialog`, `AlertDialog`, `DropdownMenu`와 이 부품으로 만든 것(`GlobalAlertDialogs`, `SheetDialogContent`, `ImageViewer`, `KebabMenu`)이 해당합니다.
  - 흐려지며 닫히는 동안에는 안쪽의 클릭을 무시합니다. 확인 창의 `onConfirm`과 메뉴 항목의 `onClick`이 빠르게 두 번 눌러도 한 번만 불립니다.
  - 코드에서 고칠 것은 없습니다.

- bf2d4aa: 소제목 글자 토큰의 설명이 지금은 없는 클래스 `text-muted-foreground`를 함께 쓰라고 안내하던 것을 `text-fg-neutral-muted`로 바로잡았습니다. 토큰 값은 그대로입니다.
- 172c0a1: 그림자 토큰 `s3`과 `s4`의 설명에서 드롭다운 메뉴와 하위 메뉴가 서로 뒤바뀐 것을 바로잡았습니다. 그림자 값은 그대로입니다.

## 2.0.0

### Major Changes

- 17e13ac: `Badge`의 `variant="destructive"`를 없앴습니다. 1.2.0에서 알린 대로입니다. `tone="critical"`로 바꿔 주세요. 바꾸지 않으면 타입 오류가 나고 빨간 배경이 칠해지지 않습니다.

  ```tsx
  // 전
  <Badge variant="destructive">거절됨</Badge>

  // 후
  <Badge tone="critical">거절됨</Badge>
  ```

  밝은 테마에서는 전과 같은 색입니다. 어두운 테마에서는 바탕이 더 밝아지고 글자가 어두워집니다. `Button`과 `DropdownMenuItem`의 `variant="destructive"`는 그대로입니다. 토큰 목록에서는 `badge.variant.destructive`로 시작하는 이름 세 개가 없어집니다.

- 6770236: 확인 창(`GlobalAlertDialogs`)이 문구를 문장 끝에서 줄바꿈할 때 문장 끝을 보는 규칙을 토스트(`toast`)와 같게 맞췄습니다. 이제 한글 바로 뒤의 `.` `?` `!` 다음에서만 줄을 바꿉니다.

  - 느낌표로 끝난 문장 뒤에서도 줄이 바뀝니다.
  - 한글로 끝나지 않는 문장(숫자·영문·괄호로 끝난 문장, 영어 문장) 뒤에서는 줄이 바뀌지 않습니다.
  - 문장 끝이 아닌 마침표(`_ . -` 같은 기호 나열) 뒤에서도 바뀌지 않습니다.

  코드에서 고칠 것은 없습니다. 위에 해당하는 문구를 확인 창에 넘기고 있다면 줄 수가 달라집니다.

- 2625a65: 오류 상자(`FormAlert`)가 문자열로 받은 글을 문장 단위로 줄바꿈합니다. 좁아서 한 줄에 다 들어가지 않으면 문장 중간이 아니라 문장 앞에서 줄이 바뀝니다. 한 줄에 다 들어가는 글은 전과 같습니다.

  - 문장은 한글 바로 뒤의 `.` `?` `!` 다음 공백에서 나눕니다.
  - 상자 안의 링크(`a`)는 `inline-block`이 되어 중간에서 끊기지 않고 통째로 다음 줄로 갑니다.
  - 문자열이 아닌 자식(요소, 조각(`<>…</>`) 안의 글)은 그대로 그립니다.

  코드에서 고칠 것은 없습니다. 좁은 폭에서 여러 문장 글의 줄 나뉨이 달라지고, 그려지는 글이 문장마다 `span`으로 나뉩니다. Testing Library의 `getByText`로 여러 문장 글을 통째로 찾던 테스트는 `getByRole('alert')`과 `toHaveTextContent`로 바꿔야 합니다.

- 00f0f89: 토스트(`toast`)가 두 문장 이상인 문자열을 문장 단위로 줄바꿈하는 방식이 바뀝니다. 지금까지는 문장마다 늘 줄을 바꿨습니다. 이제 한 줄에 다 들어가면 그대로 한 줄이고, 들어가지 않을 때만 문장 앞에서 줄이 바뀝니다. 한 문장 문구, `description`, 문자열이 아닌 문구는 전과 같습니다.

  - 두 문장 이상인 문자열은 `SentenceText`로 감싸 sonner에 넘깁니다. 한 문장 문자열은 그대로 넘깁니다.
  - `Toaster`의 제목에서 `whitespace-pre-line`을 뺐습니다. 문구에 직접 넣은 줄바꿈(`\n`)은 이제 줄을 바꾸지 않습니다.
  - 버튼(`action`) 자리는 전과 같습니다. 두 문장 이상이거나 `description`이 있으면 글 아래, 한 문장이면 글 옆입니다.

  코드에서 고칠 것은 없습니다. 짧은 두 문장 토스트가 한 줄이 되어 낮아집니다. sonner에 넘어간 첫 인자를 문자열로 단언하던 테스트는 요소를 그려 문장 조각으로 확인해야 합니다.

### Minor Changes

- 6770236: 문구를 문장으로 나누는 함수 `splitSentences`를 `@baechan/ui/lib/text/sentence`에서 가져올 수 있습니다. 한글 바로 뒤의 `.` `?` `!` 다음 공백에서 나눕니다. 토스트와 확인 창이 여러 문장 문구를 문장 끝에서 줄바꿈할 때 쓰는 규칙과 같습니다.
- 2625a65: 여러 문장으로 된 글을 좁을 때만 문장 앞에서 줄이 바뀌게 그리는 부품 `SentenceText`를 더했습니다(`Experimental`). `@baechan/ui/atoms/sentence-text`에서 가져옵니다. 문장 하나를 `inline-block` 조각으로 감싸, 남은 자리에 통째로 들어가지 않는 문장만 다음 줄로 보냅니다. 색과 글자 크기는 정하지 않고 놓인 자리의 것을 씁니다.

## 1.3.0

### Minor Changes

- 3245508: 오류가 아닌 안내를 담는 상자 `Callout`을 더했습니다(`Experimental`).

  - `@baechan/ui/elements/Callout`에서 가져옵니다. 뜻은 `variant`(`neutral`, `informative`, `positive`, `warning`, `critical`)로 고르고, 적지 않으면 `neutral`입니다.
  - `title`(제목), `icon`(앞 아이콘, `null`이면 그리지 않음), `action`(아래 버튼이나 링크)을 받습니다. 글자는 늘 본문색이고 바탕·테두리·아이콘 색만 뜻을 따릅니다.
  - 역할(`role`)을 달지 않아 나타나도 화면 낭독기가 하던 말을 끊지 않습니다. 바로 알려야 하면 `role="status"`를 넘겨 주세요. 폼을 보내지 못한 이유는 지금처럼 `FormAlert`로 알립니다.
  - `Experimental`이라 다음 부 버전에서 이름과 모양이 바뀔 수 있습니다.

- d53a140: `EmptyState`에 제목·아이콘·버튼 자리를, `SearchInput`에 테두리 모양을 더했습니다.

  - `EmptyState`가 `icon`, `title`, `action`을 받습니다. 하나라도 주면 아이콘, 제목, 안내 글, 버튼 순서로 가운데에 쌓고 안내 글은 한 단계 작아집니다. 아무것도 안 주면 전과 같습니다.
  - `SearchInput`에 `variant="outline"`이 생겼습니다. 테두리를 둘러 옅은 회색 화면에서도 칸이 보입니다. 밝은 테마의 바탕은 흰색이고 `className`으로 바꿉니다. 어두운 테마의 바탕은 `Input`과 같습니다. 적지 않으면 전과 같은 `filled`입니다.
  - `@baechan/ui/tokens` 목록에서 `EmptyState`에 있던 값 두 개의 이름이 바뀌었습니다(`id` 기준으로 `empty-state.base.*`에서 `empty-state.root.base.*`). 값은 그대로이고 부품을 쓰는 코드는 고칠 것이 없습니다. 이 이름을 목록에서 직접 찾는 코드가 있다면 바꿔 주세요.
  - `PasswordInput`의 보기 버튼에 `aria-pressed`를 두지 않는 까닭을 부품 문서에 적었습니다. 동작은 그대로입니다.

- 04c0b47: `ImageViewer` 안에서 이미지를 확대하고 옮길 수 있습니다.

  - 손가락 두 개로 벌리거나 두 번 탭하면 이미지만 커지고, 커진 이미지는 한 손가락으로 끌어 옮깁니다. 전에는 브라우저가 화면 전체를 확대했고, 그 뒤 한 손가락으로 끌면 움직이지 않았습니다.
  - 마우스와 트랙패드는 ctrl+휠이나 트랙패드 핀치, 더블클릭으로 확대합니다. 확대한 뒤 끌거나 휠을 굴리면 옮겨집니다. 휠만 굴려서는 확대되지 않습니다.
  - 이미지를 눌러도 창이 닫히지 않습니다. 닫기는 이미지 밖의 바탕, 닫기 버튼, Esc로 합니다. 이미지를 눌러 닫는 동작에 기대던 안내가 있다면 바꿔 주세요.
  - 확대에 쓰는 `react-zoom-pan-pinch`가 의존성으로 함께 설치됩니다. 속성은 그대로입니다.

### Patch Changes

- ecd7784: `SheetDialogContent`가 화면 키보드로 화면 높이가 바뀔 때 다시 열리는 것처럼 움직이던 것을 고쳤습니다. 이제 움직임 없이 새 높이로 놓입니다. 여닫는 움직임은 그대로입니다.

## 1.2.0

### Minor Changes

- bfa88ff: `Badge`에 상태의 뜻에 맞는 색을 고르는 `tone`을 더하고, 포인트 색이나 흐린 글을 잘못 따라가던 색 두 가지를 바로잡았습니다.

  - `Badge`에 `tone`이 생겼습니다. `positive`(성공), `warning`(주의), `critical`(위험), `informative`(안내)를 세 모양(`default`, `secondary`, `outline`)에 모두 쓸 수 있습니다. 적지 않으면 전과 같습니다.
  - `Badge`의 `variant="destructive"`는 2.0.0에서 없앨 예정입니다. 그때까지 똑같이 보입니다. `<Badge tone="critical">`로 바꿔 주세요. 어두운 테마에서는 바탕이 더 밝아지고 글자가 어두워집니다.
  - `Tooltip`이 포인트 색을 따라가지 않습니다. 포인트 색을 바꾼 프로젝트에서는 말풍선이 검정(어두운 테마에서는 밝은 회색)이 됩니다. 전처럼 포인트 색을 쓰려면 CSS 변수 `--bui-color-bg-neutral-solid`와 `--bui-color-fg-on-neutral-solid`를 덮어쓰세요.
  - `Button`의 `outline`·`ghost`가 감싼 영역의 글자색을 물려받지 않고 본문색으로 보입니다. 흐린 글 안에서 막힌 버튼처럼 보이던 것을 고쳤습니다. 색을 칠한 바탕 안이라 그 영역의 글자색이 필요하면 `className="text-inherit"`를 넘겨 주세요.
  - 옅은 상태 색과 그 위의 글자 색 이름이 늘었습니다(`bg-bg-positive-weak`, `text-fg-positive-contrast` 등). 목록은 `node_modules/@baechan/ui/dist/docs/colors.md`에 있습니다.

### Patch Changes

- fef04a3: README의 "버전 약속"에 부품의 상태에 따른 약속을 더했습니다. `Experimental` 부품은 부 버전에서도 바뀔 수 있고, 없앨 부품과 속성은 부 버전에서 `@deprecated`로 알린 뒤 다음 주 버전에서 없앱니다. 지금 있는 부품은 모두 `Ready`라 고칠 것이 없습니다.
- 2394452: 새로 설치한 프로젝트에서 창 안의 메뉴가 열리지 않던 것을 고쳤습니다.

  - 창(`Dialog`) 안에서 `DropdownMenu`가 열리지 않고, `Select`를 Esc로 닫으면 창까지 닫힌 뒤 화면 전체가 눌리지 않았습니다. 설치할 때 Radix의 같은 모듈이 두 버전으로 깔려서였습니다. Radix를 최신으로 올리고 모두 범위(`^`)로 적어, 새로 설치하거나 최신 Radix를 쓰는 프로젝트에는 한 버전만 깔립니다.
  - 프로젝트가 옛 버전의 Radix를 직접 묶어 두었다면 여전히 두 버전이 될 수 있습니다. README "이미 Radix를 쓰고 있다면"의 명령으로 확인해 주세요.
  - README의 Provider 예시를 밝은 테마로 바꿨습니다. 앱이 어두운 테마를 갖추지 않았는데 `defaultTheme="system"`으로 두었다면 어두운 컴퓨터에서 글자가 안 보일 수 있으니 `defaultTheme="light" enableSystem={false}`로 바꿔 주세요.
  - 포인트 색과 부품의 글자를 바꾸는 법을 README "앱에 맞추기"에 적었습니다. 쓸 수 있는 색 이름은 `node_modules/@baechan/ui/dist/docs/colors.md`에 있습니다.

## 1.1.0

### Minor Changes

- AI 도구가 읽을 부품 문서를 패키지에 넣었습니다.

  - `node_modules/@baechan/ui/dist/docs/llms.txt`가 목차이고, 부품마다 언제 쓰는지, 예제 코드, 접근성 안내, 속성을 적은 글이 있습니다. 설치한 버전에 맞는 내용입니다.
  - 프로젝트의 AI 안내문(`AGENTS.md`, Claude Code는 `CLAUDE.md`)에 붙여 넣을 문구가 README "AI 도구에 알려 주기"에 있습니다.
  - 부품과 가져오는 경로는 그대로입니다.

## 1.0.1

### Patch Changes

- d505cab: 어두운 테마에서 채운 색 위의 글자가 흐리던 것을 고쳤습니다.

  - `fg.on-critical-solid`·`fg.on-informative-solid`·`fg.on-positive-solid`가 어두운 테마에서 흰색 대신 거의 검정입니다. 바탕과의 대비가 2.1~2.9에서 6.9~9.4로 올랐습니다(작은 글자의 기준은 4.5).
  - `Button`과 `Badge`의 `destructive`는 흰 글자 그대로입니다. 어두운 테마에서 바탕을 옅게 칠해 어둡기 때문입니다.
  - 어두운 테마에서 이 세 바탕색에 `text-white`를 직접 얹어 쓰고 있었다면 `text-fg-on-critical-solid`처럼 짝이 되는 글자색으로 바꿔 주세요.

- 밝은 테마에서 `DropdownMenuItem`의 `variant="destructive"`를 고르면 글자가 흐리던 것을 고쳤습니다.

  - 마우스나 초점이 간 동안의 글자색이 더 진한 빨강입니다. 바탕과의 대비가 4.0에서 5.4로 올랐습니다(작은 글자의 기준은 4.5). 평소 글자색, 아이콘, 어두운 테마는 그대로입니다.
  - 이 색을 쓸 수 있게 `text-fg-critical-contrast` 클래스(`--bui-color-fg-critical-contrast`)를 더했습니다. 바탕이 칠해진 곳에 빨간 글자를 놓을 때 씁니다.

## 1.0.0

### Major Changes

- 첫 안정 버전입니다. 이제 쓰는 쪽에서 고칠 것이 생기는 변경(속성이나 import 경로를 없애거나 이름을 바꾸는 것 등)과 색·간격 같은 겉모습 변경은 주 버전에서만 합니다. 대비가 모자란 것처럼 잘못된 모양을 바로잡는 것은 예외입니다. 자세한 약속은 README의 "버전 약속"에 있습니다.

  쓰라고 만든 경로만 남기고 닫았습니다.

  - `@baechan/ui/recipes/*`는 가져올 수 없습니다. 부품이 안에서 쓰는 클래스 묶음입니다. 링크에 버튼 모양을 입히려면 `@baechan/ui/atoms/button`의 `buttonVariants`를 씁니다.
  - `@baechan/ui/lib/*`는 `lib/toast/toast`(`toast`), `lib/tailwind/utils`(`cn`), `lib/types/select-option`(`SelectOptionType`)만 남습니다.

### Minor Changes

- 71b6568: `FormField`의 import 경로가 바뀌었습니다. `@baechan/ui/elements/form/_base/FormField`를 `@baechan/ui/elements/form/FormField`로 고칩니다. 속성과 동작은 그대로입니다.

  elements와 layouts 부품의 속성에도 설명을 달았습니다. 편집기에서 속성 위에 마우스를 올리면 무엇을 정하는 속성인지와 기본값이 보입니다.

- 35c2ad8: 키보드 초점과 화면 낭독기가 읽는 이름을 고쳤습니다.

  - `Dialog`·`AlertDialog`로 만든 모든 창은 닫히면 초점이 열기 직전에 있던 곳으로 돌아갑니다. 메뉴 항목으로 열었으면 메뉴를 연 버튼으로 갑니다. `onCloseAutoFocus`에서 `preventDefault()`를 부르면 직접 정할 수 있습니다.
  - 닫기 버튼이 없는 `AlertDialog`는 열릴 때 초점이 창 안의 첫 버튼으로 갑니다.
  - `ImageViewer`는 첫 장이나 마지막 장에 닿아 누르던 버튼이 막히면 반대쪽 버튼으로, `BackToTopButton`은 누르면 페이지 맨 앞으로 초점을 옮깁니다.
  - `ImageAttachmentPreviews`는 하나를 빼면 다음 빼기 버튼으로, 맨 뒤를 뺐으면 그 앞 버튼으로 초점을 옮깁니다. 마지막 하나를 빼면 부품이 사라지므로 쓰는 쪽에서 옮겨야 합니다. 이때 쓰도록 `ImageAttachmentButton`이 `ref`를 받습니다.
  - `FormCheckbox`와 `FormCheckboxGroup`은 오류 글을 화면 낭독기가 함께 읽게 잇고, 검증에 걸리면 초점을 받습니다. `FormCheckbox`는 안내 글도 잇고, 검증에 걸리면 테두리가 빨갛게 바뀝니다. `FormCheckboxGroup`은 `label`을 묶음의 이름으로 알립니다.
  - `LinkThumbnail`은 이미지를 받지 못해도 `alt`를 읽습니다.
  - 메뉴 조각에 `inset={false}`를 넘기면 들여 쓰지 않습니다.

- 0b41d4a: `FormInput`과 `FormInputPassword`의 안내 글과 오류 글을 화면 낭독기가 입력칸과 함께 읽습니다. 검증에 걸리면 입력칸에 `aria-invalid`가 켜집니다. 직접 넘긴 `aria-describedby`는 함께 이어지고, 직접 넘긴 `aria-invalid`는 그 값이 쓰입니다.

  오류가 난 칸에 초점이 있을 때의 모양이 바뀝니다. 진한 빨강 고리 대신 `Input`과 같은 빨강 테두리와 옅은 고리가 보입니다.

- 5238fa7: `ImageAttachmentPreviews`가 사진마다의 상태를 받습니다(`statuses`). `uploading`이면 사진을 어둡게 덮고 도는 표시를, `rejected`이면 빨간 테두리와 경고 아이콘을 보입니다. 넘기지 않으면 지금과 같습니다.

  문구 묶음 `UiTexts`에 `imageAttachmentField.uploadingAt`과 `imageAttachmentField.rejectedAt`이 생겼습니다. 문구를 직접 만들어 넘기는 앱은 두 값을 더해야 합니다.

- f92f05b: 1.0.0 전에 이름과 모양을 정리했습니다. 쓰고 있다면 아래처럼 고칩니다.

  - `KebabMenu`의 `className`이 펼쳐지는 메뉴가 아니라 ⋮ 버튼에 붙습니다. 버튼에 쓰던 `triggerClassName`은 `className`으로, 메뉴에 쓰던 `className`은 `contentClassName`으로 바꿉니다.
  - `SearchInput`의 `shortcut`과 `@baechan/ui/lib/hooks/useKeydown`을 없앴습니다. 단축키가 필요하면 쓰는 쪽에서 글쇠를 듣고 `ref`로 초점을 줍니다.
  - 문구 묶음 `UiTexts`에서 `authLayout`과 `errorLayout`을 빼고 `toaster.region`을 더했습니다. 문구를 직접 적었다면 고치고, `KO_UI_TEXTS`를 그대로 넘겼다면 할 일이 없습니다.
  - `Toaster`를 `UiTextsProvider` 안에 둡니다. 밖에 두면 오류가 납니다. 토스트 영역과 닫기 버튼의 이름을 영어 대신 문구 묶음의 글로 읽습니다.
  - `Button`·`Badge`·`FeaturedIcon`의 `variant`와 `Button`의 `size`에 `null`을 넘길 수 없습니다. 넘기지 않으면 기본값이 쓰입니다.
  - `DropdownMenuItem`의 `variant`는 `default`와 `destructive`만 받습니다. 나머지 값은 `default`와 모양이 같았습니다.
  - `PasswordInput`은 `onClear`와 `hasValue`를 받지 않습니다. 지우기 버튼이 비밀번호를 보는 버튼과 겹쳤습니다.

  `Checkbox`에 `checked="indeterminate"`를 주면 가로줄이 보입니다. 전에는 바탕 없이 체크 표시만 보였습니다.

### Patch Changes

- 90c5f24: 나머지 atoms 부품의 속성에도 설명을 달았습니다. `Checkbox`·`Select`·`DropdownMenu`·`Tooltip`처럼 편집기에서 속성 위에 마우스를 올리면 무엇을 정하는 속성인지와 기본값이 보입니다.
- 8a6b3fd: `Button`·`Dialog`·`FormInput`의 속성에 설명을 달았습니다. 편집기에서 속성 위에 마우스를 올리면 무엇을 정하는 속성인지와 기본값이 보입니다.

## 0.1.1

### Patch Changes

- 소개 문서에서 "아직 npm에 올리지 않았습니다" 안내를 지웠습니다. 부품과 토큰은 0.1.0과 같습니다.

## 0.1.0

### Minor Changes

- 첫 공개 버전. 버튼·입력·대화창 같은 부품과 디자인 토큰을 담았습니다. 모든 부품이 `Experimental`이라 0.x 동안에는 부 버전에서 속성·모양·import 경로가 바뀔 수 있습니다.
