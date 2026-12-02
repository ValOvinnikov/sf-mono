import 'server-only';

import { BLOB_ACCESS } from '@platform/constants/blob';
import { put, type PutBlobResult } from '@vercel/blob';

export const putPublicBlob = (
  pathname: string,
  body: Buffer,
  { contentType, token }: { contentType: string; token: string },
): Promise<PutBlobResult> =>
  put(pathname, body, {
    access: BLOB_ACCESS.PUBLIC,
    addRandomSuffix: true,
    contentType,
    token,
  });
