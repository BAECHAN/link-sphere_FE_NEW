---
'@baechan/ui': patch
---

새로 설치한 프로젝트에서 창 안의 메뉴가 열리지 않던 것을 고쳤습니다.

- 창(`Dialog`) 안에서 `DropdownMenu`가 열리지 않고, `Select`를 Esc로 닫으면 창까지 닫힌 뒤 화면 전체가 눌리지 않았습니다. 설치할 때 Radix의 같은 모듈이 두 버전으로 깔려서였습니다. Radix를 최신으로 올리고 모두 범위(`^`)로 적어, 새로 설치하거나 최신 Radix를 쓰는 프로젝트에는 한 버전만 깔립니다.
- 프로젝트가 옛 버전의 Radix를 직접 묶어 두었다면 여전히 두 버전이 될 수 있습니다. README "이미 Radix를 쓰고 있다면"의 명령으로 확인해 주세요.
- README의 Provider 예시를 밝은 테마로 바꿨습니다. 앱이 어두운 테마를 갖추지 않았는데 `defaultTheme="system"`으로 두었다면 어두운 컴퓨터에서 글자가 안 보일 수 있으니 `defaultTheme="light" enableSystem={false}`로 바꿔 주세요.
- 포인트 색과 부품의 글자를 바꾸는 법을 README "앱에 맞추기"에 적었습니다. 쓸 수 있는 색 이름은 `node_modules/@baechan/ui/dist/docs/colors.md`에 있습니다.
