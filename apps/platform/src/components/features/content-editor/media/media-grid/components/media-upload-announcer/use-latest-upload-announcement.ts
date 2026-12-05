'use client';

import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';
import { MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export const useLatestUploadAnnouncement = (uploads: TMediaUploadItem[]) => {
  const t = useTranslations('contentEditor.media');
  const announcement = ({
    name: filename,
    phase,
    refusal,
  }: TMediaUploadItem): TMaybeUndefined<string> => {
    if (phase === MEDIA_UPLOAD_PHASE.DONE) return t('uploaded', { filename });
    if (phase === MEDIA_UPLOAD_PHASE.REFUSED) return refusal;
    if (phase === MEDIA_UPLOAD_PHASE.FAILED) {
      return t('uploadFailed', { filename });
    }
    return undefined;
  };
  const [previous, setPrevious] = useState(uploads);
  const [latest, setLatest] = useState(() =>
    uploads.find((upload) => announcement(upload)),
  );

  if (previous !== uploads) {
    setPrevious(uploads);
    const settled = uploads.find(
      (upload) =>
        announcement(upload) &&
        previous.find(({ id }) => id === upload.id)?.phase !== upload.phase,
    );
    if (settled) setLatest(settled);
  }

  return latest && { id: latest.id, text: announcement(latest) };
};
