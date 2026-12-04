import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { isAutomaticRedirectDocument } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isUndefined } from '@shinefold/utils/primitives';
import { values } from 'remeda';

export const isStoredAutomaticRedirect = async (
  tenantId: string,
  section: string,
  documentId: string,
): Promise<boolean> => {
  if (section !== CONTENT_SECTION.REDIRECTS) return false;

  const copies = await Promise.all(
    values(CONTENT_COPY).map((copy) =>
      queries.contentDocuments.getContentDocument(tenantId, documentId, copy),
    ),
  );

  return copies.some(
    (entry) =>
      !isUndefined(entry) && isAutomaticRedirectDocument(entry.document),
  );
};
