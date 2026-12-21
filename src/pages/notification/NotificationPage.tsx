import { NotificationList } from '@/widgets/notification/notification-list/ui/NotificationList';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { Callout } from '@baechan/ui/elements/Callout';
import { TEXTS } from '@/shared/config/texts';
import { isPushSupported } from '@/shared/lib/firebase/push-support';

export function NotificationPage() {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <h1 className="text-screen-title">{TEXTS.notification.pageTitle}</h1>
      {!isPushSupported() && (
        <Callout>
          <SentenceText>{TEXTS.notification.pushUnsupported}</SentenceText>
        </Callout>
      )}
      <NotificationList />
    </div>
  );
}
