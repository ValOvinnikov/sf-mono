'use client';

import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';
import { Button } from '@platform/components/shared/button';
import { UpgradeLinkButton } from '@platform/components/shared/upgrade-link-button';
import { UsageMeter } from '@platform/components/shared/usage-meter';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  MEDIA_UPLOAD_PERCENT_MAX,
  MEDIA_UPLOAD_PHASE,
} from '@platform/constants/media';
import { METER_TONE } from '@platform/constants/meter';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { SIZE } from '@shinefold/config';
import { isOneOf } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { mediaUploadTileVariants } from './media-upload-tile-variants';

const PROBLEM_PHASES = [MEDIA_UPLOAD_PHASE.REFUSED, MEDIA_UPLOAD_PHASE.FAILED];

export type TMediaUploadTileProps = {
  upload: TMediaUploadItem;
  canUpgrade: boolean;
  onDismiss: (id: string) => void;
};

export const MediaUploadTile = ({
  upload,
  canUpgrade,
  onDismiss,
}: TMediaUploadTileProps) => {
  const t = useTranslations('contentEditor.media');
  const {
    id,
    name: filename,
    progress,
    phase,
    refusal,
    refusalReason,
  } = upload;
  const isProblem = isOneOf(PROBLEM_PHASES, phase);
  const canUpgradeForStorage =
    canUpgrade && refusalReason === UPLOAD_REFUSAL.STORAGE_FULL;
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
              max={MEDIA_UPLOAD_PERCENT_MAX}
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
            {canUpgradeForStorage && (
              <UpgradeLinkButton>{t('storage.seePlans')}</UpgradeLinkButton>
            )}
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
