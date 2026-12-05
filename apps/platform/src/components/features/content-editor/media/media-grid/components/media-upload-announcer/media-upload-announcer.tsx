'use client';

import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';

import { mediaUploadAnnouncerVariants } from './media-upload-announcer-variants';
import { useLatestUploadAnnouncement } from './use-latest-upload-announcement';

export type TMediaUploadAnnouncerProps = {
  uploads: TMediaUploadItem[];
};

export const MediaUploadAnnouncer = ({
  uploads,
}: TMediaUploadAnnouncerProps) => {
  const latest = useLatestUploadAnnouncement(uploads);

  return (
    <div aria-live="polite" className={mediaUploadAnnouncerVariants()}>
      {latest && <p key={latest.id}>{latest.text}</p>}
    </div>
  );
};
