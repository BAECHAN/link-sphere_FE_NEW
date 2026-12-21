import { useAuthStore } from '@/shared/store/auth.store';
import { fcmApi } from '@/shared/api/fcm.api';

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY as string;

/**
 * 서비스 워커(public/firebase-messaging-sw.js)는 import.meta.env를 읽지 못해, 예전엔 Firebase
 * 설정을 그 파일에 평문으로 적어 공개 레포에 커밋했다. 빌드 때 주입된 값을 등록 URL의
 * 쿼리로 넘기고 서비스 워커가 self.location에서 읽게 해, 설정값이 레포에 남지 않게 한다
 * (2026-10-03, #301 노출 수습).
 */
function buildServiceWorkerUrl(): string {
  const params = new URLSearchParams({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
    appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
  });

  return `/firebase-messaging-sw.js?${params.toString()}`;
}

/**
 * 브라우저 알림 권한을 요청하고 이 기기의 FCM 토큰을 서버에 등록합니다.
 * 로그인 성공 직후 호출하세요.
 *
 * 2026-12-21부터 "FCM 토큰"의 값은 Firebase가 없애기로 한 등록 토큰이 아니라 FID(Firebase Installation ID, 앱이 설치된
 * 브라우저마다 붙는 고유 번호)다. 함수 이름과 API 필드(`token`)는 그대로 두었다
 * (https://firebase.google.com/docs/cloud-messaging/migrate/tokens-to-fids, docs/FCM-PUSH-NOTIFICATION.md §5).
 */
export async function requestAndRegisterFcmToken(): Promise<void> {
  await registerFcmToken(() => Notification.requestPermission());
}

/**
 * 이미 알림을 허용한 기기만 FCM 토큰을 서버에 다시 등록합니다. 권한은 묻지 않습니다.
 * 비밀번호를 바꾸면(auth.queries.ts의 useChangePasswordMutation) 세션 계열(familyId)이 새로 발급돼
 * 토큰을 새 계열로 옮겨야 합니다. 앱을 열 때 세션이 복원되면(useAuth.ts의 restoreAuthWithResult) 계열은
 * 그대로지만(/auth/refresh는 같은 계열 안에서 회전한다), 서버에 아직 없거나 계열이 비어 있는
 * (session_family_id NULL) 옛 토큰이 다음 발송 때 지워지지 않도록 다시 등록합니다.
 *
 * 세션 복원은 사용자가 아무것도 누르지 않은 때라 권한을 묻지 않는다 - web.dev는 _"페이지 로드 시나
 * 사용자 상호작용 없이 절대 묻지 마라"_ (번역, https://web.dev/articles/permissions-best-practices)고
 * 쓰고, Lighthouse도 이를 notification-on-start 감사로 감점한다. 비밀번호 변경은 사용자가 누른 직후지만
 * 알림과 무관한 동작이라 여기서도 묻지 않는다. 아직 정하지 않은 사용자는 다음 로그인 때
 * requestAndRegisterFcmToken이 묻는다. 권한이 없으면 Firebase SDK도 불러오지 않는다.
 */
export async function reregisterFcmTokenIfGranted(): Promise<void> {
  if (!isNotificationGranted()) {
    return;
  }

  await registerFcmToken(async () => Notification.permission);
}

function isNotificationGranted(): boolean {
  // 보안 컨텍스트가 아니거나 알림을 지원하지 않는 브라우저에는 Notification 자체가 없다.
  return 'Notification' in window && Notification.permission === 'granted';
}

/**
 * Firebase SDK를 여기서 동적 import하는 이유: 이 함수는 로그인 상태에서만
 * 호출된다 - 정적으로 import하면 비로그인 방문자도 초기 번들에서 Firebase 전체를
 * 받게 된다(실측: 2026-09-26 빌드에서 vendor 청크에 포함돼 있었다,
 * docs/plans/2026-09-25-lighthouse-perf.md 참고).
 */
async function registerFcmToken(
  resolvePermission: () => Promise<NotificationPermission>
): Promise<void> {
  if (!VAPID_KEY) {
    console.warn('[FCM] VITE_FIREBASE_VAPID_KEY is not set');

    return;
  }

  // SDK 청크 로드 실패도 아래 catch로 잡는다 - 호출부가 void로 부르므로 여기서 놓치면 처리되지
  // 않은 rejection이 된다(새로고침 여부는 main.tsx의 vite:preloadError 리스너가 정한다)
  try {
    const [{ onRegistered, register }, { messaging }] = await Promise.all([
      import('firebase/messaging'),
      import('@/shared/lib/firebase/firebase'),
    ]);

    if (!messaging) {
      return;
    }

    const permission = await resolvePermission();

    if (permission !== 'granted') {
      console.info('[FCM] Notification permission denied');

      return;
    }

    // 서비스 워커를 처음 설치(또는 등록 URL이 바뀌어 새로 설치)하는 순간엔 아직 활성 워커가
    // 없어 구독이 "no active Service Worker"로 실패한다 - 활성화될 때까지 기다린 등록을 쓴다.
    await navigator.serviceWorker.register(buildServiceWorkerUrl());
    const serviceWorkerRegistration = await navigator.serviceWorker.ready;

    // register()는 FID를 돌려주지 않고 콜백으로 넘긴다. 부를 때마다 불리고, 나중에 FID가 바뀌면 SDK가 스스로 다시 등록해
    // 또 부른다. SDK가 콜백을 기다리지 않아, 서버 등록 실패는 아래 catch가 아니라 여기서 잡는다.
    onRegistered(messaging, (fid) => {
      registerTokenToServer(fid).catch((error) => {
        console.error('[FCM] Error registering FCM token to server:', error);
      });
    });

    await register(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration,
    });
  } catch (error) {
    console.error('[FCM] Error requesting FCM token:', error);
  }
}

/**
 * 로그아웃 시 이 기기의 FCM 등록을 해제합니다(Firebase `unregister`). FID 자체는 그대로 남아, 다시 로그인하면 같은 값으로
 * 등록된다. 알림을 허용하지 않은 기기에서는 부르지 않는다 - unregister()는 등록한 적이 없어도 삭제 요청을 보낸다. 허용했다가
 * 거둔 기기는 Firebase 등록이 남지만 아래 이유로 발송되지 않는다.
 *
 * 서버의 fcm_tokens 행은 FE가 지우지 않는다 - 로그아웃(auth.queries.ts의 useLogoutMutation)은
 * 이 함수보다 먼저 auth 상태를 비워 DELETE를 보낼 accessToken이 남아 있지 않다. 그 행은
 * 로그아웃으로 폐기된 세션 계열(session_family_id)에 묶여 있어 발송 대상에서 빠지고, BE가
 * 다음 발송 직전에 지운다(FcmService.sendToUser → deleteStaleTokensForUser,
 * docs/FCM-PUSH-NOTIFICATION.md §5).
 */
export async function unregisterFcmToken(): Promise<void> {
  if (!isNotificationGranted()) {
    return;
  }

  const [{ unregister }, { messaging }] = await Promise.all([
    import('firebase/messaging'),
    import('@/shared/lib/firebase/firebase'),
  ]);

  if (!messaging) {
    return;
  }

  try {
    await unregister(messaging);
  } catch (error) {
    console.error('[FCM] Error unregistering FCM token:', error);
  }
}

async function registerTokenToServer(token: string): Promise<void> {
  // 로그인 성공·비밀번호 변경 성공·세션 복원 성공마다 항상 서버에 재등록한다 - BE가 이
  // 요청의 access 토큰에서 세션 회전 계열(familyId)을 읽어 fcm_tokens에 함께 저장하고,
  // 그 계열이 나중에 죽으면(로그아웃 등) 이 토큰도 자동으로 발송 대상에서 빠진다
  // (docs/FCM-PUSH-NOTIFICATION.md 참고). 이전에는 같은 토큰 문자열이면 재등록을
  // 건너뛰었지만, 그러면 세션이 바뀌어도(비밀번호 변경 등) familyId가 갱신되지 않아
  // 옛 계열에 묶인 채로 다음 발송 때 끊겨버린다.
  const accessToken = getAccessTokenFromStore();

  if (!accessToken) {
    return;
  }

  await fcmApi.registerToken(token);
  console.info('[FCM] Token registered to server');
}

/** Zustand auth store에서 accessToken을 꺼내옵니다. (React 컴포넌트 외부에서 getState() 사용) */
function getAccessTokenFromStore(): string | null {
  return useAuthStore.getState().accessToken ?? null;
}
