import 'server-only';

import { CONTENT_EXPORT_LOG } from '@platform/constants/content-export';
import { deleteBlobBestEffort } from '@platform/server/blob/delete-blob-best-effort';
import { putPublicBlob } from '@platform/server/blob/put-public-blob';
import { inspectMediaFile } from '@platform/server/content/media/inspect-media-file';
import type { TMediaUploadAllowance } from '@platform/server/content/media/media-upload-allowance';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import {
  mediaBlobPathname,
  toMediaFilename,
} from '@platform/utils/media-blob-path/media-blob-path';
import { queries } from '@shinefold/db';
import { okResult, type TResult } from '@shinefold/utils';

import type { TExportAssetFile } from './open-content-export';

type TRefusedExportAsset = { id: string; failure: TUploadFailure };

export type TExportAssetsImport = {
  uploaded: number;
  kept: number;
  refused: TRefusedExportAsset[];
};

const uploadExportAsset = async (
  file: TExportAssetFile,
  allowance: TMediaUploadAllowance,
  token: string,
): Promise<TResult<number, TUploadFailure>> => {
  const { id, originalFilename } = file;
  const { tenantId, userId } = allowance;
  const inspected = await inspectMediaFile(
    new Blob([new Uint8Array(await file.read())]),
    allowance,
  );
  if (!inspected.ok) return inspected;

  const { bytes, contentType, width, height, blurPlaceholder } = inspected.data;
  const filename = toMediaFilename(originalFilename);
  const { url } = await putPublicBlob(
    mediaBlobPathname(tenantId, filename),
    bytes,
    { contentType, token },
  );
  const isCreated = await queries.contentAssets.createContentAssetIfMissing(
    tenantId,
    {
      id,
      url,
      mediaType: contentType,
      sizeBytes: bytes.byteLength,
      width,
      height,
      blurPlaceholder,
      originalFilename: filename,
      createdBy: userId,
    },
  );
  if (!isCreated) {
    await deleteBlobBestEffort(url, CONTENT_EXPORT_LOG.ASSET_DELETE_FAILED, {
      tenantId,
      assetId: id,
    });
  }
  return okResult(isCreated ? bytes.byteLength : 0);
};

export const importExportAssets = async (
  files: readonly TExportAssetFile[],
  allowance: TMediaUploadAllowance,
  token: string,
): Promise<TExportAssetsImport> => {
  const existing = await queries.contentAssets.listContentAssetsByIds(
    allowance.tenantId,
    files.map(({ id }) => id),
  );
  const keptIds = new Set(existing.map(({ id }) => id));
  const result: TExportAssetsImport = { uploaded: 0, kept: 0, refused: [] };
  let { remainingBytes } = allowance;

  for (const file of files) {
    if (keptIds.has(file.id)) {
      result.kept += 1;
      continue;
    }
    const uploaded = await uploadExportAsset(
      file,
      { ...allowance, remainingBytes },
      token,
    );
    if (uploaded.ok) {
      remainingBytes -= uploaded.data;
      if (uploaded.data > 0) result.uploaded += 1;
      else result.kept += 1;
    } else {
      result.refused.push({ id: file.id, failure: uploaded.error });
    }
  }

  return result;
};
