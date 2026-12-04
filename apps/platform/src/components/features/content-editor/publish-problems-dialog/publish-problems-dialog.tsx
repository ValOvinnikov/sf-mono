'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import {
  useContentDocumentForm,
  useLanguageFieldHref,
} from '@platform/components/features/content-editor/content-document-form';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import { Button } from '@platform/components/shared/button';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { useRouter } from '@platform/i18n/navigation';
import type { TContentProblem } from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { publishProblemsDialogVariants } from './publish-problems-dialog-variants';
import {
  type TPublishProblemLink,
  usePublishProblemLinks,
} from './use-publish-problem-links';

export type TPublishProblemsDialogProps = {
  problems: readonly TContentProblem[];
  onClose: () => void;
};

export const PublishProblemsDialog = ({
  problems,
  onClose,
}: TPublishProblemsDialogProps) => {
  const t = useTranslations('contentEditor.publish');
  const { revealField, language, documentProblemAlertId } =
    useContentDocumentForm();
  const hrefOf = useLanguageFieldHref();
  const router = useRouter();
  const links = usePublishProblemLinks(problems);
  const [isRevealing, setIsRevealing] = useState(false);
  const { list, item, message } = publishProblemsDialogVariants();

  const reveal = ({ path, language: problemLanguage }: TPublishProblemLink) => {
    setIsRevealing(true);
    onClose();
    if (problemLanguage && problemLanguage !== language) {
      router.replace(hrefOf(problemLanguage, path));
      return;
    }
    if (!hasLength(path)) {
      requestAnimationFrame(() =>
        document.getElementById(documentProblemAlertId)?.focus(),
      );
      return;
    }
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
        popup={{ finalFocus: !isRevealing }}
        actions={
          <AlertDialog.Close
            render={<Button type="button" variant={BUTTON_VARIANT.SECONDARY} />}
          >
            {t('backToEditing')}
          </AlertDialog.Close>
        }
      >
        <ul role={ARIA_ROLE.LIST} className={list()}>
          {links.map((link) => (
            <li key={link.key} className={item()}>
              <Button
                variant={BUTTON_VARIANT.LINK}
                onClick={() => reveal(link)}
              >
                {link.label}
              </Button>
              <span className={message()}>{link.message}</span>
            </li>
          ))}
        </ul>
      </AlertDialogShell>
    </AlertDialog.Root>
  );
};
