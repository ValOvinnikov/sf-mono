'use client';

import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';
import { MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import { useTranslations } from 'next-intl';

import { mediaUploadAnnouncerVariants } from './media-upload-announcer-variants';

export type TMediaUploadAnnouncerProps = {
  uploads: TMediaUploadItem[];
};

export const MediaUploadAnnouncer = ({
  uploads,
}: TMediaUploadAnnouncerProps) => {
  const t = useTranslations('contentEditor.media');

  const announcement = ({
    name: filename,
    phase,
    refusal,
  }: TMediaUploadItem) => {
    if (phase === MEDIA_UPLOAD_PHASE.DONE) return t('uploaded', { filename });
    if (phase === MEDIA_UPLOAD_PHASE.REFUSED) return refusal;
    if (phase === MEDIA_UPLOAD_PHASE.FAILED) {
      return t('uploadFailed', { filename });
    }
    return undefined;
  };

  return (
    <div aria-live="polite" className={mediaUploadAnnouncerVariants()}>
      {uploads.map((upload) => {
        const text = announcement(upload);
        return text ? <p key={upload.id}>{text}</p> : null;
      })}
    </div>
  );
};
