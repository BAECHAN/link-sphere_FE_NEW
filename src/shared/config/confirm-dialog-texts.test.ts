import { describe, expect, it } from 'vitest';
import { CONFIRM_DIALOG_TEXTS, toConfirmTexts } from '@/shared/config/confirm-dialog-texts';
import { TEXTS } from '@/shared/config/texts';
import * as stories from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs.stories';
import doc from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs.mdx?raw';
import type { LeaveConfirmTexts } from '@/shared/store/unsavedChanges.store';

const toStoryName = (key: string) => `${key.charAt(0).toUpperCase()}${key.slice(1)}`;
const STORY_NAMES = Object.keys(CONFIRM_DIALOG_TEXTS).map(toStoryName).sort();

const isLeaveConfirmTexts = (value: object): value is LeaveConfirmTexts =>
  ['title', 'message', 'confirm', 'cancel'].every((key) => key in value);

/** 이탈 문구는 묶음 안에 묶음이 들어 있어 끝까지 내려가며 찾는다 */
function findLeaveTexts(value: unknown): LeaveConfirmTexts[] {
  if (typeof value !== 'object' || value === null) {
    return [];
  }

  return [
    ...(isLeaveConfirmTexts(value) ? [value] : []),
    ...Object.values(value).flatMap(findLeaveTexts),
  ];
}

// 새 확인창을 더하고 모음 페이지에 빠뜨리면 여기서 걸린다(docs/FE-ARCHITECTURE.md §10)
describe('Storybook의 확인창 모음', () => {
  it('확인창마다 스토리가 있고, 없어진 확인창의 스토리는 남아 있지 않다', () => {
    const { default: _meta, ...confirmStories } = stories;

    expect(Object.keys(confirmStories).sort()).toEqual(STORY_NAMES);
  });

  it('문서의 "예제"에 확인창이 하나씩 모두 있다', () => {
    const [, examples = ''] = doc.split('\n## 예제\n');
    const shown = [...examples.matchAll(/<Canvas of=\{RouteAlertDialogsStories\.(\w+)\}/g)];

    expect(shown.map(([, name]) => name).sort()).toEqual(STORY_NAMES);
  });
});

describe('CONFIRM_DIALOG_TEXTS', () => {
  it('TEXTS.unsavedChanges의 이탈 문구가 모두 들어 있다', () => {
    const leaveTexts = findLeaveTexts(TEXTS.unsavedChanges);

    expect(leaveTexts.length).toBeGreaterThan(0);
    expect(Object.values(CONFIRM_DIALOG_TEXTS)).toEqual(
      expect.arrayContaining(leaveTexts.map(toConfirmTexts))
    );
  });
});
