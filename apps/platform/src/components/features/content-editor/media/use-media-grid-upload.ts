import type {
  TMediaGridStorage,
  TMediaGridUpload,
} from '@platform/components/features/content-editor/media/media-grid';
import { useMediaUpload } from '@platform/components/features/content-editor/media/use-media-upload';
import type { TMediaUploadLimits } from '@platform/server/content/media/media-library-shapes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useRef, type ChangeEvent } from 'react';

const NO_UPLOAD_LIMITS: TMediaUploadLimits = {
  tenantId: '',
  uploadLimitBytes: 0,
  remainingBytes: 0,
};

export const useMediaGridUpload = (
  uploadLimits: TMaybeUndefined<TMediaUploadLimits>,
  storage: TMediaGridStorage,
  onUploaded: (assetId: string) => void,
) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { uploads, uploadFiles, dismiss } = useMediaUpload({
    ...(uploadLimits ?? NO_UPLOAD_LIMITS),
    onUploaded,
  });

  const chooseFiles = () => inputRef.current?.click();

  const handleChosen = (event: ChangeEvent<HTMLInputElement>) => {
    uploadFiles(Array.from(event.target.files ?? []));
    event.target.value = '';
  };

  const gridUpload: TMaybeUndefined<TMediaGridUpload> = uploadLimits && {
    uploads,
    uploadLimitBytes: uploadLimits.uploadLimitBytes,
    onFiles: uploadFiles,
    onChoose: chooseFiles,
    onDismiss: dismiss,
    ...storage,
  };

  return { gridUpload, chooseFiles, inputRef, handleChosen };
};
