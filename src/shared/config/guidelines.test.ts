import { describe, expect, it } from 'vitest';
import {
  GUIDELINE_SECTIONS,
  GUIDELINES_EFFECTIVE_DATE,
  GUIDELINES_INTRO,
} from '@/shared/config/guidelines';

const contacts = GUIDELINE_SECTIONS.flatMap(({ contactGroups = [] }) =>
  contactGroups.flatMap((group) => group.contacts)
);

describe('운영 원칙 화면의 글', () => {
  it('절마다 제목이 다르고 보일 글이 있다', () => {
    const titles = GUIDELINE_SECTIONS.map(({ title }) => title);

    expect(new Set(titles).size).toBe(titles.length);
    expect(
      GUIDELINE_SECTIONS.filter(
        ({ items = [], contactGroups = [], paragraph }) =>
          items.length === 0 && contactGroups.length === 0 && !paragraph
      )
    ).toEqual([]);
  });

  it('바깥 기관의 링크는 모두 https다', () => {
    const links = contacts.flatMap(({ href }) => (href ? [href] : []));

    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((href) => new URL(href).protocol !== 'https:')).toEqual([]);
  });

  it('시행일이 있으면 YYYY-MM-DD다', () => {
    expect(GUIDELINES_EFFECTIVE_DATE ?? '2027-01-01').toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  // TEXTS와 같은 말투 규칙(texts.test.ts). 이 글은 TEXTS 밖에 있어 그 검사가 보지 못한다
  it('합쇼체가 없다', () => {
    const texts = [
      GUIDELINES_INTRO,
      ...GUIDELINE_SECTIONS.flatMap(({ title, items = [], contactGroups = [], paragraph = '' }) => [
        title,
        ...items.flatMap(({ name = '', body }) => [name, body]),
        ...contactGroups.map(({ when }) => when),
        paragraph,
      ]),
      ...contacts.map(({ label }) => label),
    ];
    // 한 줄에 여러 문장이 있어 문장 끝마다 본다
    const sentences = texts.flatMap((text) => text.split(/(?<=[.?!])\s+/));

    expect(sentences.filter((sentence) => /니다[.:]?$|니까\?$/.test(sentence))).toEqual([]);
  });
});
