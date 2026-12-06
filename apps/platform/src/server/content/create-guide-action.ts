'use server';

import { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { SECTION_NAVIGATION_FIELD } from '@shinefold/config/content-model';

import { admitAddedPageCreation } from './admit-added-page-creation';
import { buildNewKindDocument } from './build-new-kind-document';
import type { TNewContentDocumentResult } from './content-document-action-input';
import { contentLanguageFields } from './content-language-fields';
import { saveNewContentDocument } from './save-new-content-document';

export const createGuideAction = async (
  tenantId: string,
  language?: string,
): Promise<TNewContentDocumentResult> => {
  const access = await admitAddedPageCreation(tenantId);
  if (!access.isAdmitted) return access.refusal;

  const {
    context: { tenant, membership },
    type,
  } = access;

  return saveNewContentDocument({
    tenantId: tenant.id,
    userId: membership.userId,
    failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
    buildDocument: (id, onPageTemplateCreated) =>
      buildNewKindDocument(
        { tenant, userId: membership.userId, onPageTemplateCreated },
        type,
        id,
        {
          ...contentLanguageFields(tenant, language),
          [SECTION_NAVIGATION_FIELD]: true,
        },
      ),
  });
};
