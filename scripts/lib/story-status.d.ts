// scripts/는 tsconfig 밖 평문 JS라, src/의 테스트와 .storybook이 import할 때 쓰는 타입 선언(story-status.js와 함께 고친다)
interface StoryIndexEntry {
  type?: 'docs' | 'story';
  importPath: string;
  name: string;
  tags: string[];
}

export const STATUS_INFO: Record<
  'experimental' | 'ready' | 'deprecated',
  { label: string; listLabel: string | null; description: string }
>;
export const STATUS_TAGS: (keyof typeof STATUS_INFO)[];
export function readStatus(story: string): keyof typeof STATUS_INFO | null;
export function readListLabel(tags: string[]): string | null;
export function checkStoryStatus(index: { entries: Record<string, StoryIndexEntry> }): {
  checked: number;
  problems: string[];
};
