'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TSharedChange } from '@platform/server/content/publish-set/publish-set-types';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

import { SharedChangePageRow } from './components/shared-change-page-row/shared-change-page-row';
import { sharedChangeDialogVariants } from './shared-change-dialog-variants';

type TSharedChangeDialogProps = {
  title: string;
  changes: readonly TSharedChange[];
  describeChange?: (change: TSharedChange) => string;
  onPublishEverywhere: () => void;
  onCopy?: () => void;
  onClose: () => void;
  hasKinds?: boolean;
};

export const SharedChangeDialog = ({
  title,
  changes,
  describeChange,
  onPublishEverywhere,
  onCopy,
  onClose,
  hasKinds = false,
}: TSharedChangeDialogProps) => {
  const t = useTranslations('contentEditor.publish');
  const publishRef = useRef<TMaybeNull<HTMLButtonElement>>(null);
  const {
    changes: changesSlot,
    change: changeSlot,
    list,
  } = sharedChangeDialogVariants();

  return (
    <AlertDialog.Root
      open={hasLength(changes)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <AlertDialogShell
        title={title}
        popup={{ initialFocus: publishRef }}
        actions={
          <>
            <AlertDialog.Close
              render={
                <Button type="button" variant={BUTTON_VARIANT.SECONDARY} />
              }
            >
              {t('cancel')}
            </AlertDialog.Close>
            {onCopy && (
              <Button variant={BUTTON_VARIANT.SECONDARY} onClick={onCopy}>
                {t('copyForThisPage')}
              </Button>
            )}
            <Button
              ref={publishRef}
              variant={BUTTON_VARIANT.PRIMARY}
              onClick={onPublishEverywhere}
            >
              {t('publishEverywhere')}
            </Button>
          </>
        }
      >
        <div className={changesSlot()}>
          {changes.map((change) => (
            <div key={change.id} className={changeSlot()}>
              {describeChange && <Text>{describeChange(change)}</Text>}
              <Text variant="supporting">{t('updatesEverywhere')}</Text>
              <ul role={ARIA_ROLE.LIST} className={list()}>
                {change.pages.map((page) => (
                  <SharedChangePageRow
                    key={page.id}
                    page={page}
                    hasKind={hasKinds}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </AlertDialogShell>
    </AlertDialog.Root>
  );
};
