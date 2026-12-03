import 'server-only';

import {
  CONTENT_PUBLISH_REFUSAL,
  type TContentPublishRefusal,
} from '@platform/constants/content-publish';
import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents/content-document-copy';
import { isOneOf } from '@shinefold/utils/primitives';

import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

type TPublishableDraft =
  | { isPublishable: true; entry: TContentDocumentEntry }
  | { isPublishable: false; refusal: TContentPublishRefusal };

export const loadPublishableDraft = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
): Promise<TPublishableDraft> => {
  const entry = await queries.contentDocuments.getContentDocument(
    tenantId,
    documentId,
    CONTENT_COPY.DRAFT,
  );
  if (
    !entry ||
    !isOneOf(CONTENT_SECTION_EDITORS[section].types, entry.document._type)
  ) {
    return { isPublishable: false, refusal: CONTENT_PUBLISH_REFUSAL.NOT_FOUND };
  }

  return (await isStoredAutomaticRedirect(tenantId, section, documentId))
    ? { isPublishable: false, refusal: CONTENT_PUBLISH_REFUSAL.READ_ONLY }
    : { isPublishable: true, entry };
};
