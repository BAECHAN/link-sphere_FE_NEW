import { Fragment } from 'react';
import {
  GUIDELINE_SECTIONS,
  GUIDELINES_EFFECTIVE_DATE,
  GUIDELINES_INTRO,
  type GuidelineContact,
} from '@/shared/config/guidelines';
import { TEXTS } from '@/shared/config/texts';
import { DateUtil } from '@/shared/utils/date.util';

function Contact({ label, href }: GuidelineContact) {
  if (!href) {
    return label;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2"
    >
      {label}
    </a>
  );
}

export function GuidelinesPage() {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-screen-title">{TEXTS.guidelines.pageTitle}</h1>
        <p className="text-sm text-fg-neutral-muted">{GUIDELINES_INTRO}</p>
        {GUIDELINES_EFFECTIVE_DATE && (
          <p className="text-xs text-fg-neutral-muted">
            {TEXTS.guidelines.effectiveDate(DateUtil.formatKorean(GUIDELINES_EFFECTIVE_DATE))}
          </p>
        )}
      </div>
      {GUIDELINE_SECTIONS.map(({ title, items, contactGroups, paragraph }) => (
        <section key={title} className="space-y-2 border-t border-stroke-neutral-subtle pt-4">
          <h2 className="font-semibold">{title}</h2>
          <div className="space-y-2 text-sm text-fg-neutral-muted">
            {items && (
              <ul className="list-disc space-y-1 pl-5">
                {items.map(({ name, body }) => (
                  <li key={body}>
                    {name && (
                      <>
                        <span className="font-medium text-fg-neutral">{name}</span>:{' '}
                      </>
                    )}
                    {body}
                  </li>
                ))}
              </ul>
            )}
            {contactGroups && (
              <ul className="list-disc space-y-1 pl-5">
                {contactGroups.map(({ when, contacts }) => (
                  <li key={when}>
                    {when}:{' '}
                    {contacts.map((contact, index) => (
                      <Fragment key={contact.label}>
                        {index > 0 && ', '}
                        <Contact {...contact} />
                      </Fragment>
                    ))}
                  </li>
                ))}
              </ul>
            )}
            {paragraph && <p>{paragraph}</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
