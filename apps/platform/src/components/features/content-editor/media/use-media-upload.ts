'use client';

import {
  MEDIA_UPLOAD_BATCH_FILES,
  MEDIA_UPLOAD_PHASE,
  MEDIA_UPLOADS_IN_FLIGHT,
} from '@platform/constants/media';
import { quickCheckMediaFile } from '@platform/utils/media-quick-check/media-quick-check';
import { useUploadRefusalText } from '@platform/utils/use-upload-error-text/use-upload-error-text';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { useRef } from 'react';

import { uploadMediaFile } from './upload-media-file';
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
      const result = await uploadMediaFile({
        tenantId,
        file,
        onProgress: (progress) => update(id, { progress }),
        onProcessing: () =>
          update(id, { phase: MEDIA_UPLOAD_PHASE.PROCESSING }),
      });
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
