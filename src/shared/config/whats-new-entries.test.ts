import { describe, expect, it } from 'vitest';
import { WHATS_NEW_DAYS } from '@/shared/config/whats-new-entries';
import { LATEST_WHATS_NEW_ID } from '@/shared/config/whats-new';

const features = WHATS_NEW_DAYS.flatMap((day) => day.features);

describe('새로운 기능 화면의 글', () => {
  it('메뉴의 점이 읽는 최신 id가 맨 위 기능과 같다', () => {
    expect(LATEST_WHATS_NEW_ID).toBe(features[0]?.id);
  });

  it('기능의 id가 서로 다르다', () => {
    const ids = features.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('날짜가 겹치지 않고 최신순이다', () => {
    const dates = WHATS_NEW_DAYS.map(({ date }) => date);

    expect(dates).toEqual([...new Set(dates)].sort().reverse());
    expect(dates.filter((date) => !/^\d{4}-\d{2}-\d{2}$/.test(date))).toEqual([]);
  });

  it('날짜마다 올린 글이 있다', () => {
    const emptyDays = WHATS_NEW_DAYS.filter(
      (day) => day.features.length === 0 && day.fixes.length === 0
    );

    expect(emptyDays).toEqual([]);
  });

  // TEXTS와 같은 말투 규칙(texts.test.ts). 이 글은 TEXTS 밖에 있어 그 검사가 보지 못한다
  it('합쇼체가 없다', () => {
    const sentences = features.flatMap(({ title, body }) => [title, body]);

    expect(sentences.filter((sentence) => /니다[.:]?$|니까\?$/.test(sentence))).toEqual([]);
  });
});
