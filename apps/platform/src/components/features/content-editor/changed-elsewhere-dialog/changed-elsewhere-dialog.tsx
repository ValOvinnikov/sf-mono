'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TReloadedContentDocument } from '@platform/server/content/load-content-draft-action';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

import { ChangedElsewhereTitle } from './components/changed-elsewhere-title/changed-elsewhere-title';
import {
  type TChangedElsewhereActions,
  useChangedElsewhereChoice,
} from './use-changed-elsewhere-choice';

export type TChangedElsewhereDialogProps = TChangedElsewhereActions & {
  onLoaded: (reloaded: TReloadedContentDocument) => void;
};

export const ChangedElsewhereDialog = (
  choiceOptions: TChangedElsewhereDialogProps,
) => {
  const t = useTranslations('contentEditor.changedElsewhere');
  const {
    document,
    draftSave: { changedElsewhere },
  } = useContentDocumentForm();
  const { isLoading, isCopying, loadTheirs, keepMine } =
    useChangedElsewhereChoice(choiceOptions);
  const canCopy = !isPermanentContentType(document._type);

  return (
    <AlertDialog.Root open={Boolean(changedElsewhere)}>
      <AlertDialogShell
        title={
          changedElsewhere && (
            <ChangedElsewhereTitle
              typeName={document._type}
              lastSave={changedElsewhere}
            />
          )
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
