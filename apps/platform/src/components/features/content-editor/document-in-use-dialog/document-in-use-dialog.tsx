'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import { Button } from '@platform/components/shared/button';
import { TextLink } from '@platform/components/shared/text-link';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TDocumentInUseAction } from '@platform/constants/content-revert';
import type { TDocumentInUsePlace } from '@platform/server/content/document-in-use/document-in-use-places';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { documentInUseDialogVariants } from './document-in-use-dialog-variants';
import { useDocumentInUseLinks } from './use-document-in-use-links';

export type TDocumentInUseDialogProps = {
  title: string;
  action: TDocumentInUseAction;
  places: readonly TDocumentInUsePlace[];
  onClose: () => void;
};

export const DocumentInUseDialog = ({
  title,
  action,
  places,
  onClose,
}: TDocumentInUseDialogProps) => {
  const t = useTranslations('contentEditor.inUse');
  const links = useDocumentInUseLinks(places);
  const { list, item } = documentInUseDialogVariants();

  return (
    <AlertDialog.Root
      open={hasLength(places)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <AlertDialogShell
        title={t('title', { title })}
        description={t(`description.${action}`)}
        actions={
          <AlertDialog.Close
            render={<Button type="button" variant={BUTTON_VARIANT.SECONDARY} />}
          >
            {t('close')}
          </AlertDialog.Close>
        }
      >
        <ul role={ARIA_ROLE.LIST} className={list()}>
          {links.map(({ key, label, href }) => (
            <li key={key} className={item()}>
              {href ? <TextLink href={href}>{label}</TextLink> : label}
            </li>
          ))}
        </ul>
      </AlertDialogShell>
    </AlertDialog.Root>
  );
};
