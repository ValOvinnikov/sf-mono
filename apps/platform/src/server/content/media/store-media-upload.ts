import 'server-only';

import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import { okResult, type TResult } from '@shinefold/utils';
import { type HeadBlobResult, put } from '@vercel/blob';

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

// The upload is rewritten when its bytes or its served type change, so the recorded URL never serves an unsanitised SVG or a mislabelled file.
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
  const { bytes, contentType, width, height, blurPlaceholder } = inspected.data;

  const isUnchanged =
    contentType === blob.contentType && bytes.byteLength === blob.size;
  const url = isUnchanged
    ? blob.url
    : (
        await put(mediaBlobPathname(allowance.tenantId, blob.pathname), bytes, {
          access: 'public',
          addRandomSuffix: true,
          contentType,
          token,
        })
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
