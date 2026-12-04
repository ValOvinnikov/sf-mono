import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ALERT_TYPE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { mediaPickerStatusVariants } from './media-picker-status-variants';

export type TMediaPickerStatusProps = {
  onRetry: () => void;
};

export const MediaPickerStatus = ({ onRetry }: TMediaPickerStatusProps) => {
  const t = useTranslations('contentEditor.mediaPicker');
  const retryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    retryRef.current?.focus();
  }, []);

  return (
    <div className={mediaPickerStatusVariants()}>
      <Alert
        type={ALERT_TYPE.ERROR}
        description={t('loadFailed')}
        action={
          <Button
            ref={retryRef}
            variant={BUTTON_VARIANT.SECONDARY}
            onClick={onRetry}
          >
            {t('retry')}
          </Button>
        }
      />
    </div>
  );
};
