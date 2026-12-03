'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import { Button } from '@platform/components/shared/button';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type {
  TContentPath,
  TContentProblem,
} from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { publishProblemsDialogVariants } from './publish-problems-dialog-variants';
import { usePublishProblemLinks } from './use-publish-problem-links';

export type TPublishProblemsDialogProps = {
  problems: readonly TContentProblem[];
  onClose: () => void;
};

export const PublishProblemsDialog = ({
  problems,
  onClose,
}: TPublishProblemsDialogProps) => {
  const t = useTranslations('contentEditor.publish');
  const { revealField } = useContentDocumentForm();
  const links = usePublishProblemLinks(problems);
  const [isRevealing, setIsRevealing] = useState(false);
  const { list, item, message } = publishProblemsDialogVariants();

  const reveal = (path: TContentPath) => {
    setIsRevealing(true);
    onClose();
    revealField(path);
  };

  return (
    <AlertDialog.Root
      open={hasLength(problems)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen) setIsRevealing(false);
      }}
    >
      <AlertDialogShell
        title={t('problemsTitle', { count: problems.length })}
        finalFocus={!isRevealing}
        actions={
          <AlertDialog.Close
            render={<Button type="button" variant={BUTTON_VARIANT.SECONDARY} />}
          >
            {t('backToEditing')}
          </AlertDialog.Close>
        }
      >
        <ul role={ARIA_ROLE.LIST} className={list()}>
          {links.map(({ key, label, message: problemMessage, path }) => (
            <li key={key} className={item()}>
              <Button
                variant={BUTTON_VARIANT.LINK}
                onClick={() => reveal(path)}
              >
                {label}
              </Button>
              <span className={message()}>{problemMessage}</span>
            </li>
          ))}
        </ul>
      </AlertDialogShell>
    </AlertDialog.Root>
  );
};
