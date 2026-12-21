import { describe, it, expect, vi, beforeEach, afterEach, afterAll } from 'vitest';
import { onRegistered, register, unregister, type Messaging } from 'firebase/messaging';
import { fcmApi } from '@/shared/api/fcm.api';
import { useAuthStore } from '@/shared/store/auth.store';
import {
  requestAndRegisterFcmToken,
  reregisterFcmTokenIfGranted,
  unregisterFcmToken,
} from '@/shared/lib/firebase/fcm';

// VAPID 키는 fcm.ts가 모듈을 불러올 때 한 번 읽으므로 import보다 먼저 넣는다(.env 유무와 상관없이 같은 값으로 테스트한다).
vi.hoisted(() => {
  vi.stubEnv('VITE_FIREBASE_VAPID_KEY', 'test-vapid-key');
});

vi.mock('firebase/messaging', () => ({
  onRegistered: vi.fn(),
  register: vi.fn(),
  unregister: vi.fn(),
}));

vi.mock('@/shared/lib/firebase/firebase', () => ({
  messaging: {},
}));

vi.mock('@/shared/api/fcm.api', () => ({
  fcmApi: {
    registerToken: vi.fn(),
  },
}));

// jsdom에는 Notification이 없다 - 테스트마다 권한 상태를 정해 넣는다.
function stubNotification(permission: NotificationPermission, requested = permission) {
  const requestPermission = vi.fn().mockResolvedValue(requested);

  vi.stubGlobal('Notification', { permission, requestPermission });

  return requestPermission;
}

// 실제 SDK처럼 register()는 값을 돌려주지 않고, 그때 등록돼 있는 onRegistered 콜백에 FID를 넘긴다.
// 콜백이 없으면 오류를 던진다(@firebase/messaging 0.13.3 index.cjs.js의 register$1).
let notifyRegistered: ((fid: string) => void) | null = null;

describe('fcm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    notifyRegistered = null;
    vi.mocked(onRegistered).mockImplementation((_messaging: Messaging, handler) => {
      notifyRegistered = handler as (fid: string) => void;

      return () => {};
    });
    vi.mocked(register).mockImplementation(async () => {
      if (!notifyRegistered) {
        throw new Error('invalid-on-registered-handler');
      }

      notifyRegistered('fid-1');
    });
    vi.mocked(unregister).mockResolvedValue(undefined);
    vi.mocked(fcmApi.registerToken).mockResolvedValue(undefined);
    // jsdom에는 serviceWorker도 없다.
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register: vi.fn().mockResolvedValue({}), ready: Promise.resolve({}) },
    });
    useAuthStore.getState().setAuth('access-token');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearAuth();
  });

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  describe('reregisterFcmTokenIfGranted', () => {
    it('아직 권한을 정하지 않았으면 묻지 않고, 등록 흐름에 들어가지 않고 조용히 끝낸다', async () => {
      const requestPermission = stubNotification('default');
      // 등록 흐름에 들어갔다면 Firebase SDK를 불러온 뒤 "권한 거부" 로그를 남긴다.
      const consoleInfo = vi.spyOn(console, 'info').mockImplementation(() => {});

      await reregisterFcmTokenIfGranted();

      expect(requestPermission).not.toHaveBeenCalled();
      expect(register).not.toHaveBeenCalled();
      expect(fcmApi.registerToken).not.toHaveBeenCalled();
      expect(consoleInfo).not.toHaveBeenCalled();
      consoleInfo.mockRestore();
    });

    it('거부했으면 묻지 않고 등록도 하지 않는다', async () => {
      const requestPermission = stubNotification('denied');

      await reregisterFcmTokenIfGranted();

      expect(requestPermission).not.toHaveBeenCalled();
      expect(fcmApi.registerToken).not.toHaveBeenCalled();
    });

    it('이미 허용했으면 묻지 않고 FID를 서버에 다시 등록한다', async () => {
      const requestPermission = stubNotification('granted');

      await reregisterFcmTokenIfGranted();

      expect(requestPermission).not.toHaveBeenCalled();
      expect(fcmApi.registerToken).toHaveBeenCalledWith('fid-1');
    });

    it('Notification이 없는 브라우저면 에러 없이 아무것도 하지 않는다', async () => {
      // 등록 흐름에 들어갔다면 Notification 참조가 ReferenceError로 잡혀 에러 로그가 남는다.
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      await reregisterFcmTokenIfGranted();

      expect(register).not.toHaveBeenCalled();
      expect(fcmApi.registerToken).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
      consoleError.mockRestore();
    });
  });

  describe('requestAndRegisterFcmToken', () => {
    it('로그인 경로는 여전히 권한을 묻고, 허용하면 FID를 등록한다', async () => {
      const requestPermission = stubNotification('default', 'granted');

      await requestAndRegisterFcmToken();

      expect(requestPermission).toHaveBeenCalledTimes(1);
      expect(fcmApi.registerToken).toHaveBeenCalledWith('fid-1');
    });

    it('나중에 FID가 바뀌어 SDK가 다시 알려 주면 새 FID도 서버에 등록한다', async () => {
      stubNotification('granted');

      await requestAndRegisterFcmToken();
      notifyRegistered?.('fid-2');

      expect(fcmApi.registerToken).toHaveBeenLastCalledWith('fid-2');
    });

    it('로그아웃한 뒤에 FID가 오면 서버에 등록하지 않는다', async () => {
      stubNotification('granted');

      await requestAndRegisterFcmToken();
      vi.mocked(fcmApi.registerToken).mockClear();
      useAuthStore.getState().clearAuth();
      notifyRegistered?.('fid-2');

      expect(fcmApi.registerToken).not.toHaveBeenCalled();
    });

    it('서버 등록이 실패하면 처리되지 않은 rejection 없이 로그만 남긴다', async () => {
      stubNotification('granted');
      const serverError = new Error('server down');
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      vi.mocked(fcmApi.registerToken).mockRejectedValue(serverError);

      await requestAndRegisterFcmToken();

      await vi.waitFor(() => {
        expect(consoleError).toHaveBeenCalledWith(expect.any(String), serverError);
      });
      consoleError.mockRestore();
    });
  });

  describe('unregisterFcmToken', () => {
    it('알림을 허용한 기기면 Firebase 등록을 해제한다', async () => {
      stubNotification('granted');

      await unregisterFcmToken();

      expect(unregister).toHaveBeenCalledTimes(1);
    });

    it('알림을 허용하지 않은 기기면 해제를 요청하지 않는다', async () => {
      stubNotification('default');

      await unregisterFcmToken();

      expect(unregister).not.toHaveBeenCalled();
    });

    it('해제가 실패해도 로그만 남기고 끝낸다', async () => {
      stubNotification('granted');
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      vi.mocked(unregister).mockRejectedValue(new Error('fid-unregister-failed'));

      await expect(unregisterFcmToken()).resolves.toBeUndefined();
      expect(consoleError).toHaveBeenCalled();
      consoleError.mockRestore();
    });
  });
});
