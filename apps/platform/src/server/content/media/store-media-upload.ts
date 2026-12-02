import 'server-only';

import { DETECTED_IMAGE_TYPE } from '@platform/constants/upload';
import { putPublicBlob } from '@platform/server/blob/put-public-blob';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import { okResult, type TResult } from '@shinefold/utils';
import type { HeadBlobResult } from '@vercel/blob';

import { inspectMediaFile } from './inspect-media-file';
import type { TMediaUploadAllowance } from './media-upload-allowance';

type TStoredMediaUpload = Omit<
  TContentAssetUpload,
  'originalFilename' | 'createdBy'
>;

const downloadBlob = async (url: string): Promise<Blob> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`downloadBlob: status ${response.status}`);
  }
  return response.blob();
};

// An SVG is always rewritten sanitised, and a raster file when its served type is wrong, so the recorded URL never serves either as uploaded.
export const storeMediaUpload = async (
  blob: HeadBlobResult,
  allowance: TMediaUploadAllowance,
  token: string,
): Promise<TResult<TStoredMediaUpload, TUploadFailure>> => {
  const inspected = await inspectMediaFile(
    await downloadBlob(blob.url),
    allowance,
  );
  if (!inspected.ok) return inspected;
  const { bytes, contentType, extension, width, height, blurPlaceholder } =
    inspected.data;

  const isServedAsUploaded =
    extension !== DETECTED_IMAGE_TYPE.SVG && contentType === blob.contentType;
  const url = isServedAsUploaded
    ? blob.url
    : (
        await putPublicBlob(
          mediaBlobPathname(allowance.tenantId, blob.pathname),
          bytes,
          { contentType, token },
        )
      ).url;

  return okResult({
    url,
    mediaType: contentType,
    sizeBytes: bytes.byteLength,
    width,
    height,
    blurPlaceholder,
  });
};
