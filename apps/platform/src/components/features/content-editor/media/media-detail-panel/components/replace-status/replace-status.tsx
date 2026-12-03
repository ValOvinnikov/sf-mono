'use client';

import { useMediaReplaceContext } from '@platform/components/features/content-editor/media/media-detail-panel/media-replace-provider';
import { Alert } from '@platform/components/shared/alert';
import { Text } from '@platform/components/shared/text';
import { UsageMeter } from '@platform/components/shared/usage-meter';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  MEDIA_UPLOAD_PERCENT_MAX,
  MEDIA_UPLOAD_PHASE,
} from '@platform/constants/media';
import { METER_TONE } from '@platform/constants/meter';
import { ALERT_TYPE } from '@shinefold/config/constants';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';

export const ReplaceStatus = ({ children }: IWithChildren) => {
  const t = useTranslations('contentEditor.media');
  const { state } = useMediaReplaceContext();

  if (state?.phase === MEDIA_UPLOAD_PHASE.UPLOADING) {
    const percent = Math.round(state.progress);
    return (
      <div role={ARIA_ROLE.STATUS}>
        <Text variant="meta">{t('uploading', { percent })}</Text>
        <UsageMeter
          value={percent}
          max={MEDIA_UPLOAD_PERCENT_MAX}
          aria={{ label: t('replace') }}
          tone={METER_TONE.BRAND}
        />
      </div>
    );
  }
  if (state?.phase === MEDIA_UPLOAD_PHASE.PROCESSING) {
    return (
      <div role={ARIA_ROLE.STATUS}>
        <Text variant="meta">{t('processingUpload')}</Text>
      </div>
    );
  }

  return (
    <>
      {state?.refusal && (
        <Alert type={ALERT_TYPE.ERROR} description={state.refusal} />
      )}
      {children}
    </>
  );
};
