import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ALERT_TYPE, SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

export type TImageLoadFailedNoteProps = {
  onRetry: () => void;
};

export const ImageLoadFailedNote = ({ onRetry }: TImageLoadFailedNoteProps) => {
  const t = useTranslations('contentEditor.imageField');

  return (
    <Alert
      type={ALERT_TYPE.ERROR}
      description={t('loadFailed')}
      action={
        <Button
          size={SIZE.XS}
          variant={BUTTON_VARIANT.SECONDARY}
          onClick={onRetry}
        >
          {t('retry')}
        </Button>
      }
    />
  );
};
