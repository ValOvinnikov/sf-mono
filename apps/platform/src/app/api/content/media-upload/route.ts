import { BLOB_UPLOAD_EVENT } from '@platform/constants/blob';
import { ACCEPTED_MEDIA_TYPES, MEDIA_LOG } from '@platform/constants/media';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { refuseMediaUploadSize } from '@platform/server/content/media/media-upload-allowance';
import { resolveMediaUploadAllowance } from '@platform/server/content/media/resolve-media-upload-allowance';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { env } from '@platform/utils/env/env';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { isMediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import { parseMediaUploadPayload } from '@platform/utils/media-upload-payload/media-upload-payload';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, HTTP_STATUS } from '@shinefold/config';
import { handleUpload } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const tokenRequestSchema = z.object({
  type: z.literal(BLOB_UPLOAD_EVENT.GENERATE_CLIENT_TOKEN),
  payload: z.object({
    pathname: z.string(),
    multipart: z.boolean(),
    clientPayload: z.string().nullable(),
  }),
});

const refused = (failure: TUploadFailure, status: number): NextResponse =>
  NextResponse.json(failure, { status });

const UPLOAD_NOT_OURS_FAILURE = refusedOutcome(UPLOAD_REFUSAL.UPLOAD_NOT_OURS);

export async function POST(request: Request): Promise<NextResponse> {
  const token = env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return refused(
      refusedOutcome(UPLOAD_REFUSAL.UPLOADS_NOT_CONFIGURED),
      HTTP_STATUS.SERVICE_UNAVAILABLE,
    );
  }

  const parsed = tokenRequestSchema.safeParse(
    await request.json().catch(() => undefined),
  );
  const upload = parsed.success
    ? parseMediaUploadPayload(parsed.data.payload.clientPayload)
    : undefined;
  if (!parsed.success || !upload) {
    return refused(UPLOAD_NOT_OURS_FAILURE, HTTP_STATUS.BAD_REQUEST);
  }

  const allowance = await resolveMediaUploadAllowance(
    upload.tenantId,
    upload.replacedAssetId,
  );
  const { tenantId, uploadLimitBytes, remainingBytes, replacedAsset } =
    allowance;
  const isReplacedAssetMissing = upload.replacedAssetId && !replacedAsset;
  if (
    isReplacedAssetMissing ||
    !isMediaBlobPathname(tenantId, parsed.data.payload.pathname)
  ) {
    return refused(UPLOAD_NOT_OURS_FAILURE, HTTP_STATUS.BAD_REQUEST);
  }
  const sizeRefusal = refuseMediaUploadSize(upload.sizeBytes, allowance);
  if (sizeRefusal) {
    logger.warn(MEDIA_LOG.UPLOAD_REFUSED, { tenantId, ...sizeRefusal });
    return refused(sizeRefusal, HTTP_STATUS.BAD_REQUEST);
  }

  try {
    const result = await handleUpload({
      token,
      request,
      body: parsed.data,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [...ACCEPTED_MEDIA_TYPES],
        maximumSizeInBytes: Math.min(uploadLimitBytes, remainingBytes),
        addRandomSuffix: true,
      }),
    });
    return NextResponse.json(result);
  } catch (error) {
    logger.error(MEDIA_LOG.UPLOAD_FAILED, {
      tenantId,
      ...toLoggableError(error),
    });
    return NextResponse.json(
      { outcome: ACTION_OUTCOME.SERVER_ERROR },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR },
    );
  }
}
