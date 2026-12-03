'use client';

import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { useTranslations } from 'next-intl';

import { richTextLinkDialogFooterVariants } from './rich-text-link-dialog-footer-variants';

export type TRichTextLinkDialogFooterProps = {
  onRemove?: () => void;
  onCancel: () => void;
  onSave: () => void;
  isPending: boolean;
  canSave: boolean;
};

export const RichTextLinkDialogFooter = ({
  onRemove,
  onCancel,
  onSave,
  isPending,
  canSave,
}: TRichTextLinkDialogFooterProps) => {
  const t = useTranslations('contentEditor.richText.link');

  return (
    <>
      {onRemove && (
        <Button
          variant={BUTTON_VARIANT.DANGER}
          isDisabled={isPending}
          onClick={onRemove}
          className={richTextLinkDialogFooterVariants()}
        >
          {t('remove')}
        </Button>
      )}
      <Button
        variant={BUTTON_VARIANT.SECONDARY}
        isDisabled={isPending}
        onClick={onCancel}
      >
        {t('cancel')}
      </Button>
      <Button
        variant={BUTTON_VARIANT.PRIMARY}
        isDisabled={!canSave}
        isPending={isPending}
        pendingLabel={t('saving')}
        onClick={onSave}
      >
        {t('save')}
      </Button>
    </>
  );
};
