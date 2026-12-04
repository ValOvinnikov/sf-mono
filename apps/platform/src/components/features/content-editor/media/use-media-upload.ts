'use client';

import { BLOB_ACCESS } from '@platform/constants/blob';
import {
  MEDIA_UPLOAD_BATCH_FILES,
  MEDIA_UPLOAD_PHASE,
  MEDIA_UPLOADS_IN_FLIGHT,
} from '@platform/constants/media';
import { recordMediaUploadAction } from '@platform/server/content/media/record-media-upload-action';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import { quickCheckMediaFile } from '@platform/utils/media-quick-check/media-quick-check';
import { serializeMediaUploadPayload } from '@platform/utils/media-upload-payload/media-upload-payload';
import { adminRoutes } from '@platform/utils/routes/routes';
import { useUploadRefusalText } from '@platform/utils/use-upload-error-text/use-upload-error-text';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { upload } from '@vercel/blob/client';
import { useRef } from 'react';

import { useMediaUploadItems } from './use-media-upload-items';

type TQueuedFile = { id: string; file: File };

type TUseMediaUploadOptions = {
  tenantId: string;
  uploadLimitBytes: number;
  remainingBytes: number;
  onUploaded?: (assetId: string) => void;
};

export const useMediaUpload = ({
  tenantId,
  uploadLimitBytes,
  remainingBytes,
  onUploaded,
}: TUseMediaUploadOptions) => {
  const refusalText = useUploadRefusalText();
  const { uploads, addUploads, update, dismiss } = useMediaUploadItems();
  const queueRef = useRef<TQueuedFile[]>([]);
  const inFlightRef = useRef(0);

  const uploadOne = async ({ id, file }: TQueuedFile) => {
    try {
      const blob = await upload(mediaBlobPathname(tenantId, file.name), file, {
        access: BLOB_ACCESS.PUBLIC,
        contentType: file.type,
        handleUploadUrl: adminRoutes.mediaUpload(),
        clientPayload: serializeMediaUploadPayload({
          tenantId,
          sizeBytes: file.size,
        }),
        onUploadProgress: ({ percentage }) =>
          update(id, { progress: percentage }),
      });
      update(id, { phase: MEDIA_UPLOAD_PHASE.PROCESSING });

      const result = await recordMediaUploadAction(
        tenantId,
        blob.url,
        file.name,
      );
      if (isOutcomeSuccess(result)) {
        update(id, { phase: MEDIA_UPLOAD_PHASE.DONE });
        onUploaded?.(result.asset.id);
      } else if (isOutcomeRefused(result)) {
        update(id, {
          phase: MEDIA_UPLOAD_PHASE.REFUSED,
          refusal: refusalText(result),
          refusalReason: result.reason,
        });
      } else {
        update(id, { phase: MEDIA_UPLOAD_PHASE.FAILED });
      }
    } catch {
      update(id, { phase: MEDIA_UPLOAD_PHASE.FAILED });
    }
  };

  const pump = () => {
    while (inFlightRef.current < MEDIA_UPLOADS_IN_FLIGHT) {
      const next = queueRef.current.shift();
      if (!next) return;
      inFlightRef.current += 1;
      void uploadOne(next).finally(() => {
        inFlightRef.current -= 1;
        pump();
      });
    }
  };

  const uploadFiles = (files: readonly File[]) => {
    let budgetBytes = remainingBytes;
    const items = files.slice(0, MEDIA_UPLOAD_BATCH_FILES).map((file) => {
      const id = crypto.randomUUID();
      const refusal = quickCheckMediaFile(file, {
        uploadLimitBytes,
        remainingBytes: budgetBytes,
      });
      if (refusal) {
        return {
          id,
          name: file.name,
          progress: 0,
          phase: MEDIA_UPLOAD_PHASE.REFUSED,
          refusal: refusalText(refusal),
          refusalReason: refusal.reason,
        };
      }
      budgetBytes -= file.size;
      queueRef.current.push({ id, file });
      return {
        id,
        name: file.name,
        progress: 0,
        phase: MEDIA_UPLOAD_PHASE.UPLOADING,
      };
    });

    addUploads(items);
    pump();
  };

  return { uploads, uploadFiles, dismiss };
};
