'use client';

import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';
import { Button } from '@platform/components/shared/button';
import { UsageMeter } from '@platform/components/shared/usage-meter';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import { METER_TONE } from '@platform/constants/meter';
import { SIZE } from '@shinefold/config';
import { isOneOf } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { mediaUploadTileVariants } from './media-upload-tile-variants';

const PERCENT_MAX = 100;
const PROBLEM_PHASES = [MEDIA_UPLOAD_PHASE.REFUSED, MEDIA_UPLOAD_PHASE.FAILED];

export type TMediaUploadTileProps = {
  upload: TMediaUploadItem;
  onDismiss: (id: string) => void;
};

export const MediaUploadTile = ({
  upload,
  onDismiss,
}: TMediaUploadTileProps) => {
  const t = useTranslations('contentEditor.media');
  const { id, name: filename, progress, phase, refusal } = upload;
  const isProblem = isOneOf(PROBLEM_PHASES, phase);
  const { root, name, status, message, dismiss } = mediaUploadTileVariants({
    isProblem,
  });
  const percent = Math.round(progress);

  return (
    <li className={root()}>
      <span className={name()}>{filename}</span>
      <span className={status()}>
        {phase === MEDIA_UPLOAD_PHASE.UPLOADING && (
          <>
            <span className={message()}>{t('uploading', { percent })}</span>
            <UsageMeter
              value={percent}
              max={PERCENT_MAX}
              aria={{ label: filename }}
              tone={METER_TONE.BRAND}
            />
          </>
        )}
        {phase === MEDIA_UPLOAD_PHASE.PROCESSING && (
          <span className={message()}>{t('processingUpload')}</span>
        )}
        {isProblem && (
          <>
            <span className={message()}>
              {refusal ?? t('uploadFailed', { filename })}
            </span>
            <Button
              variant={BUTTON_VARIANT.GHOST}
              size={SIZE.XS}
              className={dismiss()}
              onClick={() => onDismiss(id)}
            >
              {t('dismiss')}
            </Button>
          </>
        )}
      </span>
    </li>
  );
};
