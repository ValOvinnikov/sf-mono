'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  SECTION_NAVIGATION_FIELD,
} from '@shinefold/config/content-model';

import { buildNewKindDocument } from './build-new-kind-document';
import {
  admitContentDocumentAction,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
import { contentLanguageFields } from './content-language-fields';
import { saveNewContentDocument } from './save-new-content-document';

export const createGuideAction = async (
  tenantId: string,
  language?: string,
): Promise<TNewContentDocumentResult> => {
  const access = await admitContentDocumentAction(
    tenantId,
    CONTENT_SECTION.PAGES,
  );
  if (!access.isAdmitted) return access.refusal;

  const { tenant, membership } = access.context;
  const type = findContentType(ADDED_PAGE_TYPE);
  if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  return saveNewContentDocument({
    tenantId: tenant.id,
    userId: membership.userId,
    failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
    buildDocument: (id) =>
      buildNewKindDocument(tenant, type, id, {
        ...contentLanguageFields(tenant, language),
        [SECTION_NAVIGATION_FIELD]: true,
      }),
  });
};
