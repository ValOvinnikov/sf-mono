'use client';

import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import { renameTemplateAction } from '@platform/server/content/rename-template-action';
import { REFUSAL_KEYS } from '@platform/utils/use-new-content-document/use-new-content-document';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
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
  const tList = useTranslations('contentList');
  const toast = useToast();
  const router = useRouter();
  const [name, setName] = useState(title);
  const [isPending, startTransition] = useTransition();
  const trimmed = name.trim();

  const save = () =>
    startTransition(async () => {
      const result = await renameTemplateAction(tenantId, id, trimmed);

      if (isOutcomeSuccess(result)) {
        onClose();
        router.refresh();
        return;
      }

      toast.error({
        message: isOutcomeRefused(result)
          ? tList(REFUSAL_KEYS[result.reason])
          : t('failed'),
      });
    });

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => {
        if (nextIsOpen) return;
        setName(title);
        onClose();
      }}
      isPending={isPending}
      heading={{ title: t('title') }}
      footer={
        <>
          <Button
            variant={BUTTON_VARIANT.SECONDARY}
            isDisabled={isPending}
            onClick={onClose}
          >
            {t('cancel')}
          </Button>
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            isDisabled={!trimmed}
            isPending={isPending}
            pendingLabel={t('saving')}
            onClick={save}
          >
            {t('save')}
          </Button>
        </>
      }
    >
      <FormField label={t('nameLabel')}>
        <TextInput value={name} onChange={setName} />
      </FormField>
    </Dialog>
  );
};
