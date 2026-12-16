// `node scripts/check-story-docs.js`
//   공용 UI 패키지의 부품마다 문서(<부품>.mdx)가 있고 틀을 지켰는지, 부품이 정한 속성에 설명이 있는지 본다.
//   부품은 스토리 파일로 센다. 판정 규칙은 lib/story-docs.js, 틀은 docs/FE-ARCHITECTURE.md §18 "부품 문서".
import fs from 'node:fs';
import path from 'node:path';
import { withCustomConfig } from 'react-docgen-typescript';
import { checkStoryDocs, DOCGEN_OPTIONS } from './lib/story-docs.js';

const SOURCE = 'packages/ui/src';
const STORY = '.stories.tsx';

// 아직 문서를 쓰지 않은 부품. 문서를 쓰는 PR에서 지우고, 비면 이 목록과 notYet을 없앤다
// (docs/plans/2026-12-16-design-system-docs-stage4.md)
const NOT_YET = [
  'atoms/alert-dialog',
  'atoms/avatar',
  'atoms/badge',
  'atoms/card',
  'atoms/checkbox',
  'atoms/divider',
  'atoms/dropdown-menu',
  'atoms/featured-icon',
  'atoms/input',
  'atoms/kbd',
  'atoms/label',
  'atoms/labeled-divider',
  'atoms/link-thumbnail',
  'atoms/required-mark',
  'atoms/select',
  'atoms/skeleton',
  'atoms/sonner',
  'atoms/spinner',
  'atoms/switch',
  'atoms/textarea',
  'atoms/tooltip',
  'elements/ActionButton',
  'elements/ActionChip',
  'elements/BackToTopButton',
  'elements/CenteredSpinner',
  'elements/CharacterCount',
  'elements/DelayedFallback',
  'elements/DropTargetOverlay',
  'elements/EditButton',
  'elements/EmptyState',
  'elements/ErrorState',
  'elements/FilterChip',
  'elements/FormAlert',
  'elements/ImageAttachmentButton',
  'elements/ImageAttachmentPreviews',
  'elements/KebabMenu',
  'elements/LoadMoreError',
  'elements/PasswordInput',
  'elements/RelativeTime',
  'elements/SearchInput',
  'elements/ToggleButton',
  'elements/TooltipWrapper',
  'elements/dialog/SheetDialogContent',
  'elements/dialog/alert-dialog/GlobalAlertDialogs',
  'elements/dialog/image-viewer/ImageViewer',
  'elements/form/FormCheckbox',
  'elements/form/FormCheckboxGroup',
  'elements/form/FormInputPassword',
  'elements/form/_base/FormField',
  'layouts/AuthLayout',
  'layouts/ErrorLayout',
];

const names = fs
  .readdirSync(SOURCE, { recursive: true })
  .filter((file) => file.endsWith(STORY))
  .map((file) => file.slice(0, -STORY.length).split(path.sep).join('/'))
  .sort();

// 0개면 위반도 0건이라 통과로 보인다 - 패키지 경로가 바뀌어 대상을 못 찾은 것이니 실패로 알린다
if (names.length === 0) {
  console.error(`${SOURCE}에서 공용 UI 부품을 찾지 못했습니다.`);
  process.exit(1);
}

const parsed = withCustomConfig(
  path.resolve('.storybook/tsconfig.docgen.json'),
  DOCGEN_OPTIONS
).parse(names.map((name) => path.resolve(SOURCE, `${name}.tsx`)));

const { checked, problems } = checkStoryDocs({
  components: names.map((name) => {
    const doc = path.join(SOURCE, `${name}.mdx`);

    return {
      path: name,
      mdx: fs.existsSync(doc) ? fs.readFileSync(doc, 'utf8') : null,
      exports: parsed
        .filter(({ filePath }) => path.resolve(filePath) === path.resolve(SOURCE, `${name}.tsx`))
        .map(({ displayName, props }) => ({ name: displayName, props: Object.values(props) })),
    };
  }),
  notYet: NOT_YET,
});

if (problems.length > 0) {
  console.error(`공용 UI 부품 문서 문제 ${problems.length}건(${SOURCE}/ 아래 경로):`);

  for (const problem of problems) {
    console.error(`- ${problem}`);
  }

  process.exit(1);
}

console.log(`공용 UI 부품 문서 확인 통과(${checked}개, 아직 안 쓴 부품 ${NOT_YET.length}개)`);
