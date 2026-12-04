import { UsageMeter } from '@platform/components/shared/usage-meter';
import {
  MEDIA_UPLOAD_PERCENT_MAX,
  MEDIA_UPLOAD_PHASE,
  type TMediaUploadPhase,
} from '@platform/constants/media';
import { METER_TONE } from '@platform/constants/meter';
import { useTranslations } from 'next-intl';

import { mediaUploadProgressVariants } from './media-upload-progress-variants';

export type TMediaUploadProgressProps = {
  filename: string;
  phase: TMediaUploadPhase;
  progress: number;
};

export const MediaUploadProgress = ({
  filename,
  phase,
  progress,
}: TMediaUploadProgressProps) => {
  const t = useTranslations('contentEditor.media');
  const message = mediaUploadProgressVariants();

  if (phase === MEDIA_UPLOAD_PHASE.PROCESSING) {
    return <span className={message}>{t('processingUpload')}</span>;
  }
  if (phase !== MEDIA_UPLOAD_PHASE.UPLOADING) return null;

  const percent = Math.round(progress);
  return (
    <>
      <span className={message}>{t('uploading', { percent })}</span>
      <UsageMeter
        value={percent}
        max={MEDIA_UPLOAD_PERCENT_MAX}
        aria={{ label: filename }}
        tone={METER_TONE.BRAND}
      />
    </>
  );
};
