'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import {
  canAddSubPage,
  findPageRow,
} from '@platform/utils/page-tree-placement/page-tree-placement';
import { isOutcomeSuccess } from '@shinefold/config';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  buildNewDocument,
  findContentType,
  LANDING_PARENT_FIELD,
  LANGUAGE_FIELD,
} from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';

import { loadAddedPageForest } from './added-page-forest';
import {
  admitContentDocumentAction,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
import { withKindTemplate } from './kind-template';
import { rankAfterWrite } from './rank-section-pages';
import { saveNewContentDocument } from './save-new-content-document';

export const createSubPageAction = async (
  tenantId: string,
  parentId: string,
): Promise<TNewContentDocumentResult> => {
  const access = await admitContentDocumentAction(
    tenantId,
    CONTENT_SECTION.PAGES,
  );
  if (!access.isAdmitted) return access.refusal;

  const { tenant, membership } = access.context;
  const type = findContentType(ADDED_PAGE_TYPE);
  const forest = await loadAddedPageForest(tenant);
  const parent = findPageRow(forest, parentId);
  if (
    !parent ||
    !canAddSubPage(forest, parentId) ||
    type?.kind !== CONTENT_TYPE_KIND.DOCUMENT
  ) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  const result = await saveNewContentDocument({
    tenantId: tenant.id,
    userId: membership.userId,
    failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
    buildDocument: async (id) =>
      withKindTemplate(tenant.id, {
        ...buildNewDocument(
          type,
          await buildContentModelContext(tenant),
          findContentType,
        ),
        _type: type.name,
        _id: id,
        [LANGUAGE_FIELD]: parent.language,
        [LANDING_PARENT_FIELD]: reference(parentId),
      }),
  });

  if (isOutcomeSuccess(result)) {
    await rankAfterWrite({
      tenantId: tenant.id,
      parentId,
      language: parent.language,
      pageIds: [...parent.children.map(({ id }) => id), result.id],
    });
  }

  return result;
};
