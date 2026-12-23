import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@baechan/ui/atoms/button';
import { useWhatsNewPage } from '@/pages/whatsnew/hooks/useWhatsNewPage';
import { TEXTS } from '@/shared/config/texts';
import { WHATS_NEW_DAYS } from '@/shared/config/whats-new-entries';
import { DateUtil } from '@/shared/utils/date.util';

export function WhatsNewPage() {
  const { handleLinkClick } = useWhatsNewPage();

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <h1 className="text-screen-title">{TEXTS.whatsNew.pageTitle}</h1>
      {WHATS_NEW_DAYS.map(({ date, features, fixes }) => (
        <section key={date} className="space-y-4 border-t border-stroke-neutral-subtle pt-4">
          <h2 className="text-sm font-medium text-fg-neutral-muted">
            <time dateTime={date}>{DateUtil.formatKorean(date)}</time>
          </h2>
          {features.map(({ id, title, body, link }) => (
            <div key={id} className="space-y-2">
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-fg-neutral-muted">{body}</p>
              {link && (
                <Button asChild variant="outline" size="sm">
                  <Link to={link.to} onClick={(event) => handleLinkClick(event, link.to)}>
                    {link.label}
                    <ChevronRight className="size-4" />
                  </Link>
                </Button>
              )}
            </div>
          ))}
          {fixes.length > 0 && (
            <div className="space-y-1 text-sm text-fg-neutral-muted">
              <h3 className="font-medium text-fg-neutral">{TEXTS.whatsNew.fixesTitle}</h3>
              <ul className="list-disc space-y-1 pl-5">
                {fixes.map((fix) => (
                  <li key={fix}>{fix}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
