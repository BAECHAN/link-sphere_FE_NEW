import { afterEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { LocalStorageUtil } from '@/shared/utils/storage.util';
import { WhatsNewUtil } from '@/shared/utils/whats-new.util';

// setup.ts는 localStorage를 비우지 않는다
afterEach(() => {
  window.localStorage.clear();
});

describe('WhatsNewUtil', () => {
  it('본 기록이 없으면 회원에게만 안 본 기능이 있다고 한다', () => {
    expect(WhatsNewUtil.hasUnseen(true)).toBe(true);
    expect(WhatsNewUtil.hasUnseen(false)).toBe(false);
  });

  it('마지막으로 본 뒤 새 기능이 올라왔으면 회원과 비회원 모두에게 있다고 한다', () => {
    LocalStorageUtil.setItem(STORAGE_KEYS.WHATS_NEW.LAST_SEEN, 'older-feature');

    expect(WhatsNewUtil.hasUnseen(true)).toBe(true);
    expect(WhatsNewUtil.hasUnseen(false)).toBe(true);
  });

  it('봤다고 남기면 회원과 비회원 모두에게 없다고 한다', () => {
    WhatsNewUtil.markSeen();

    expect(WhatsNewUtil.hasUnseen(true)).toBe(false);
    expect(WhatsNewUtil.hasUnseen(false)).toBe(false);
  });
});
