import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ALERT_TYPE, SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

export type TDeletedImageNoteProps = {
  label: string;
  canEdit: boolean;
  onChoose: () => void;
  onRemove: () => void;
};

export const DeletedImageNote = ({
  label,
  canEdit,
  onChoose,
  onRemove,
}: TDeletedImageNoteProps) => {
  const t = useTranslations('contentEditor.imageField');
  const field = { field: label };

  return (
    <Alert
      type={ALERT_TYPE.ERROR}
      role="note"
      description={t('deleted')}
      action={
        canEdit && (
          <>
            <Button
              size={SIZE.XS}
              variant={BUTTON_VARIANT.SECONDARY}
              aria-label={t('chooseNamed', field)}
              onClick={onChoose}
            >
              {t('choose')}
            </Button>
            <Button
              size={SIZE.XS}
              variant={BUTTON_VARIANT.SECONDARY}
              aria-label={t('removeNamed', field)}
              onClick={onRemove}
            >
              {t('remove')}
            </Button>
          </>
        )
      }
    />
  );
};
