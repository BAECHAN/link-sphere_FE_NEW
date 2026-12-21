// Firebase Messaging Service Worker
// 브라우저가 닫혀 있거나 백그라운드 상태일 때 FCM 메시지를 수신해 시스템 알림을 표시합니다.
//
// Firebase 설정은 이 파일에 적지 않는다 — 앱이 빌드 때 주입된 값(VITE_FIREBASE_*)을 등록 URL의
// 쿼리로 넘기고(src/shared/lib/firebase/fcm.ts의 buildServiceWorkerUrl), 여기서 읽는다.
// 예전엔 값을 평문으로 적어 공개 레포에 커밋했다(2026-10-03 제거, #301 노출 수습).

// 버전은 package.json의 firebase와 같아야 한다(src/test/scripts/firebase-sw-version.test.ts가 확인한다)
importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-messaging-compat.js');

const configParams = new URL(self.location.href).searchParams;
const firebaseConfig = {
  apiKey: configParams.get('apiKey'),
  authDomain: configParams.get('authDomain'),
  projectId: configParams.get('projectId'),
  messagingSenderId: configParams.get('messagingSenderId'),
  appId: configParams.get('appId'),
};

// 쿼리 없이 등록된 경우(설정 누락)엔 초기화하지 않는다 — 알림 클릭 처리만 남는다
const hasConfig = Object.values(firebaseConfig).every(Boolean);

if (hasConfig) {
  firebase.initializeApp(firebaseConfig);
}

const messaging = hasConfig ? firebase.messaging() : null;

// 백그라운드 메시지 수신 → 시스템 알림 표시
// 제목·내용은 data에서 먼저 읽는다. 메시지에 notification이 있으면 Firebase SDK도 알림을 하나 띄워 두 개가 되므로 BE는 data로만
// 보낸다(docs/FCM-PUSH-NOTIFICATION.md §5)
messaging?.onBackgroundMessage((payload) => {
  const data = payload.data ?? {};

  const notificationTitle = data.title ?? payload.notification?.title ?? '새로운 알림';
  const notificationOptions = {
    body: data.body ?? payload.notification?.body ?? '',
    icon: '/favicons/android-chrome-192x192.png',
    badge: '/favicons/favicon-32x32.png',
    data: data,
    // 같은 tag의 알림은 앞의 것을 소리 없이 바꾼다. 댓글마다 하나씩 남기려고 댓글 id를 쓴다
    tag: data.commentId ?? data.type ?? 'notification',
  };

  // SDK가 이 Promise를 기다려, 알림이 뜨고 화면에 알리기 전에 워커가 끝나지 않는다
  return Promise.all([
    self.registration.showNotification(notificationTitle, notificationOptions),
    tellOpenWindows(data),
  ]);
});

// 뒤에 있는 화면에도 어느 댓글이 왔는지 알린다. SDK는 보이는 화면이 하나도 없으면 워커에만 알려 주므로, 알림을 누르지 않고
// 돌아온 화면은 새 댓글이 온 것을 모른다(src/app/hooks/useServiceWorkerMessage.ts). 알리지 못해도 알림은 떠야 해서 실패는 기록만 한다
async function tellOpenWindows({ postId, commentId }) {
  if (!postId || !commentId) {
    return;
  }

  try {
    const clientList = await clients.matchAll({ type: 'window', includeUncontrolled: true });

    for (const client of clientList) {
      client.postMessage({ type: 'NOTIFICATION_RECEIVED', postId, commentId });
    }
  } catch (error) {
    console.error('[FCM] Error telling open windows about a notification:', error);
  }
}

// 알림을 누르면 그 댓글로 간다. 열려 있는 화면이 있으면 워커는 어느 댓글인지 알리기만 하고 이동은 화면이 한다
// (src/app/hooks/useServiceWorkerMessage.ts). client.navigate는 워커가 맡지 않은 화면에서 거절되고, 같은 글이 열려 있으면
// 주소 끝만 바꿔 새 댓글을 받지 못한다(docs/FCM-PUSH-NOTIFICATION.md §5)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const { postId, commentId } = event.notification.data ?? {};
  const commentHash = commentId ? `#comment-${commentId}` : '';
  const targetUrl = postId
    ? `${self.location.origin}/post/${postId}${commentHash}`
    : self.location.origin;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if (postId) {
            client.postMessage({ type: 'NOTIFICATION_CLICK', postId, commentId });
          }

          return client.focus();
        }
      }

      return clients.openWindow(targetUrl);
    })
  );
});
