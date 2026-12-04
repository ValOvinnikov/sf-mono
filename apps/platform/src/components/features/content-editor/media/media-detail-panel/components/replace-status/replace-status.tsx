'use client';

import { useMediaReplaceContext } from '@platform/components/features/content-editor/media/media-detail-panel/media-replace-provider';
import { MediaUploadProgress } from '@platform/components/features/content-editor/media/media-upload-progress';
import { Alert } from '@platform/components/shared/alert';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  MEDIA_REPLACE_STATUS_TEST_ID,
  MEDIA_UPLOAD_PHASE,
} from '@platform/constants/media';
import { ALERT_TYPE } from '@shinefold/config/constants';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';

import { replaceStatusVariants } from './replace-status-variants';

export const ReplaceStatus = ({ children }: IWithChildren) => {
  const t = useTranslations('contentEditor.media');
  const { state, isReplacing, filename } = useMediaReplaceContext();
  const { announcement, progress } = replaceStatusVariants();

  const announce = () => {
    if (state?.phase === MEDIA_UPLOAD_PHASE.UPLOADING) {
      return t('uploadingStatus');
    }
    if (state?.phase === MEDIA_UPLOAD_PHASE.PROCESSING) {
      return t('processingUpload');
    }
    return undefined;
  };

  return (
    <>
      <span
        role={ARIA_ROLE.STATUS}
        className={announcement()}
        data-testid={MEDIA_REPLACE_STATUS_TEST_ID}
      >
        {announce()}
      </span>
      {state?.refusal && (
        <Alert type={ALERT_TYPE.ERROR} description={state.refusal} />
      )}
      {state && isReplacing && (
        <div className={progress()}>
          <MediaUploadProgress
            filename={filename}
            phase={state.phase}
            progress={state.progress}
          />
        </div>
      )}
      <div inert={isReplacing}>{children}</div>
    </>
  );
};
