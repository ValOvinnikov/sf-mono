'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { ChangedElsewhereTitle } from '@platform/components/features/content-editor/changed-elsewhere-dialog/components/changed-elsewhere-title/changed-elsewhere-title';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TMaybeUndefined, TReasonValues } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export type TChangedElsewhereChoiceButton = {
  isPending: boolean;
  isAriaDisabled?: boolean;
  onClick: () => void;
};

export type TChangedElsewhereAlertProps = {
  typeName: string;
  lastSave: TMaybeUndefined<TReasonValues>;
  loadTheirs: TChangedElsewhereChoiceButton;
  keepMine?: TChangedElsewhereChoiceButton;
};

export const ChangedElsewhereAlert = ({
  typeName,
  lastSave,
  loadTheirs,
  keepMine,
}: TChangedElsewhereAlertProps) => {
  const t = useTranslations('contentEditor.changedElsewhere');

  return (
    <AlertDialog.Root open={Boolean(lastSave)}>
      <AlertDialogShell
        title={
          lastSave && (
            <ChangedElsewhereTitle typeName={typeName} lastSave={lastSave} />
          )
        }
        description={keepMine ? t('description') : t('descriptionWithoutCopy')}
        actions={
          <>
            {keepMine && (
              <Button
                variant={BUTTON_VARIANT.SECONDARY}
                isPending={keepMine.isPending}
                isAriaDisabled={keepMine.isAriaDisabled}
                onClick={keepMine.onClick}
              >
                {t('keepMine')}
              </Button>
            )}
            <Button
              variant={BUTTON_VARIANT.PRIMARY}
              isPending={loadTheirs.isPending}
              isAriaDisabled={loadTheirs.isAriaDisabled}
              onClick={loadTheirs.onClick}
            >
              {t('loadTheirs')}
            </Button>
          </>
        }
      />
    </AlertDialog.Root>
  );
};
