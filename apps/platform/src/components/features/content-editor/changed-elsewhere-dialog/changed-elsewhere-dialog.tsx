'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { isString } from '@shinefold/utils/primitives';
import { useFormatter, useNow, useTranslations } from 'next-intl';

import {
  type TChangedElsewhereActions,
  useChangedElsewhereChoice,
} from './use-changed-elsewhere-choice';

export type TChangedElsewhereDialogProps = TChangedElsewhereActions & {
  section: TEditableContentSection;
  onLoaded: (loaded: TContentEditorDocument) => void;
};

export const ChangedElsewhereDialog = ({
  section,
  ...choiceOptions
}: TChangedElsewhereDialogProps) => {
  const t = useTranslations('contentEditor.changedElsewhere');
  const format = useFormatter();
  const now = useNow();
  const {
    document,
    draftSave: { changedElsewhere },
  } = useContentDocumentForm();
  const { isLoading, isCopying, loadTheirs, keepMine } =
    useChangedElsewhereChoice(choiceOptions);
  const { savedBy, savedAt } = changedElsewhere ?? {};
  const canCopy = !isPermanentContentType(document._type);
  const values = {
    thing: t(`things.${section}`),
    time: format.relativeTime(new Date(savedAt ?? now), now),
  };

  return (
    <AlertDialog.Root open={Boolean(changedElsewhere)}>
      <AlertDialogShell
        title={
          isString(savedBy)
            ? t('savedBy', { ...values, name: savedBy })
            : t('savedBySomeone', values)
        }
        description={canCopy ? t('description') : t('descriptionWithoutCopy')}
        actions={
          <>
            {canCopy && (
              <Button
                variant={BUTTON_VARIANT.SECONDARY}
                isPending={isCopying}
                isAriaDisabled={isLoading}
                onClick={keepMine}
              >
                {t('keepMine')}
              </Button>
            )}
            <Button
              variant={BUTTON_VARIANT.PRIMARY}
              isPending={isLoading}
              isAriaDisabled={isCopying}
              onClick={loadTheirs}
            >
              {t('loadTheirs')}
            </Button>
          </>
        }
      />
    </AlertDialog.Root>
  );
};
