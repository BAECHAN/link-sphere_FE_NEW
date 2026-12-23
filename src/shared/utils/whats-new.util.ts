import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { LATEST_WHATS_NEW_ID } from '@/shared/config/whats-new';
import { LocalStorageUtil } from '@/shared/utils/storage.util';

const KEY = STORAGE_KEYS.WHATS_NEW.LAST_SEEN;

/** "새로운 기능" 화면을 어디까지 봤는지. 이 브라우저에만 남아 기기마다 따로 센다 */
export class WhatsNewUtil {
  /**
   * 아직 안 본 새 기능이 있는지. 본 기록이 없으면 회원에게만 있다고 본다 - 이 화면이 생기기 전부터 쓰던 회원도 알아채게 하고,
   * 처음 들른 비회원에게는 모든 것이 새것이라 띄우지 않는다(docs/plans/2026-12-23-whats-new.md "대화와 달라진 점").
   */
  static hasUnseen(isAuthenticated: boolean): boolean {
    const lastSeenId = LocalStorageUtil.getItem<string>(KEY);

    if (lastSeenId === null) {
      return isAuthenticated;
    }

    return lastSeenId !== LATEST_WHATS_NEW_ID;
  }

  static markSeen(): void {
    LocalStorageUtil.setItem(KEY, LATEST_WHATS_NEW_ID);
  }
}
