'use client';

import { Dialog } from '@platform/components/shared/dialog';
import { DialogActions } from '@platform/components/shared/dialog-actions';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { useRouter } from '@platform/i18n/navigation';
import { renameTemplateAction } from '@platform/server/content/rename-template-action';
import { useNewContentFailureToast } from '@platform/utils/use-new-content-document/use-new-content-document';
import { isOutcomeSuccess } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';

export type TRenameTemplateDialogProps = {
  tenantId: string;
  template: { id: string; title: string };
  isOpen: boolean;
  onClose: () => void;
};

export const RenameTemplateDialog = ({
  tenantId,
  template: { id, title },
  isOpen,
  onClose,
}: TRenameTemplateDialogProps) => {
  const t = useTranslations('templateList.rename');
  const showFailure = useNewContentFailureToast();
  const router = useRouter();
  const [name, setName] = useState(title);
  const [isPending, startTransition] = useTransition();
  const trimmed = name.trim();

  const close = () => {
    setName(title);
    onClose();
  };

  const save = () =>
    startTransition(async () => {
      const result = await renameTemplateAction(tenantId, id, trimmed);

      if (isOutcomeSuccess(result)) {
        onClose();
        router.refresh();
        return;
      }

      showFailure(result, 'renameFailed');
    });

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && close()}
      isPending={isPending}
      heading={{ title: t('title') }}
      footer={
        <DialogActions
          cancelLabel={t('cancel')}
          submitLabel={t('save')}
          pendingLabel={t('saving')}
          isPending={isPending}
          isSubmitDisabled={!trimmed}
          onCancel={close}
          onSubmit={save}
        />
      }
    >
      <FormField label={t('nameLabel')}>
        <TextInput value={name} onChange={setName} />
      </FormField>
    </Dialog>
  );
};
