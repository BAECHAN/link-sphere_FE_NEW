import { Dialog, DialogTitle } from '@baechan/ui/atoms/dialog';
import { Kbd, KbdGroup } from '@baechan/ui/atoms/kbd';
import { SheetDialogContent } from '@baechan/ui/elements/dialog/SheetDialogContent';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { TEXTS } from '@/shared/config/texts';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { ShortcutUtil } from '@/shared/shortcut/shortcut.util';
import {
  SHORTCUT_IDS,
  SHORTCUTS,
  type ShortcutGroup,
  type ShortcutId,
} from '@/shared/shortcut/shortcuts';
import { useShortcutDialog } from '@/widgets/layout/shortcut-dialog/hooks/useShortcutDialog';

const GROUPS = Object.keys(TEXTS.shortcuts.groups) as ShortcutGroup[];

/** 등록부의 단축키를 모두 보여 주는 도움말 창 - RootLayout에 하나만 둔다. 지금 운영체제의 키만 적는다 */
export function ShortcutDialog() {
  const { isOpen, contentRef, handleOpenChange } = useShortcutDialog();
  const isMobile = useIsMobile();

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <SheetDialogContent
        ref={contentRef}
        isMobile={isMobile}
        showCloseButton
        aria-describedby={undefined}
        className={cn(!isMobile && 'max-w-md')}
      >
        <DialogTitle className="px-5 pt-5 pb-3">{TEXTS.shortcuts.dialogTitle}</DialogTitle>
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pb-5">
          {GROUPS.map((group) => (
            <ShortcutSection key={group} group={group} />
          ))}
        </div>
      </SheetDialogContent>
    </Dialog>
  );
}

function ShortcutSection({ group }: { group: ShortcutGroup }) {
  const ids = SHORTCUT_IDS.filter((id) => SHORTCUTS[id].group === group);

  return (
    <section>
      <h3 className="text-xs font-medium text-fg-neutral-muted">{TEXTS.shortcuts.groups[group]}</h3>
      <dl className="mt-1">
        {ids.map((id) => (
          <ShortcutRow key={id} id={id} />
        ))}
      </dl>
    </section>
  );
}

function ShortcutRow({ id }: { id: ShortcutId }) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-4">
      <dt className="text-sm text-fg-neutral">{SHORTCUTS[id].label}</dt>
      <dd>
        <KbdGroup>
          {ShortcutUtil.getKeyLabels(id).map((label) => (
            <Kbd key={label} className="h-6 min-w-6 px-1.5">
              {label}
            </Kbd>
          ))}
        </KbdGroup>
      </dd>
    </div>
  );
}
