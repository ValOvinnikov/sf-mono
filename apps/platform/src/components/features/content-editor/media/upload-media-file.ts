import { BLOB_ACCESS } from '@platform/constants/blob';
import {
  recordMediaUploadAction,
  type TRecordMediaUploadResult,
} from '@platform/server/content/media/record-media-upload-action';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import { serializeMediaUploadPayload } from '@platform/utils/media-upload-payload/media-upload-payload';
import { adminRoutes } from '@platform/utils/routes/routes';
import { upload } from '@vercel/blob/client';

type TUploadMediaFileInput = {
  tenantId: string;
  file: File;
  replacedAssetId?: string;
  onProgress: (percent: number) => void;
  onProcessing: () => void;
};

export const uploadMediaFile = async ({
  tenantId,
  file,
  replacedAssetId,
  onProgress,
  onProcessing,
}: TUploadMediaFileInput): Promise<TRecordMediaUploadResult> => {
  const blob = await upload(mediaBlobPathname(tenantId, file.name), file, {
    access: BLOB_ACCESS.PUBLIC,
    contentType: file.type,
    handleUploadUrl: adminRoutes.mediaUpload(),
    clientPayload: serializeMediaUploadPayload({
      tenantId,
      sizeBytes: file.size,
      replacedAssetId,
    }),
    onUploadProgress: ({ percentage }) => onProgress(percentage),
  });
  onProcessing();

  return recordMediaUploadAction(
    tenantId,
    blob.url,
    file.name,
    replacedAssetId,
  );
};
