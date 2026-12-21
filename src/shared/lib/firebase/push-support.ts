/**
 * 이 브라우저가 푸시 알림을 띄울 수 있는지. 네이버 앱 같은 앱 안 브라우저와 홈 화면에 추가하지 않은 iPhone Safari에는 이
 * 기능이 없다. 알림을 거부한 것은 보지 않는다 - 그건 사용자가 고른 것이라 안내하지 않는다(docs/NOTIFICATION-INBOX.md §5).
 */
export function isPushSupported(): boolean {
  return 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator;
}
