import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { Spinner } from '@platform/components/shared/spinner';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ALERT_TYPE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { mediaPickerStatusVariants } from './media-picker-status-variants';

export type TMediaPickerStatusProps = {
  hasFailed: boolean;
  onRetry: () => void;
};

export const MediaPickerStatus = ({
  hasFailed,
  onRetry,
}: TMediaPickerStatusProps) => {
  const t = useTranslations('contentEditor.mediaPicker');
  const retryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (hasFailed) retryRef.current?.focus();
  }, [hasFailed]);

  return (
    <div className={mediaPickerStatusVariants()}>
      {hasFailed ? (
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
      ) : (
        <Spinner label={t('loading')} />
      )}
    </div>
  );
};
