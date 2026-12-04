import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  type TDocumentType,
} from '@shinefold/config/content-model';

import {
  admitContentDocumentAction,
  documentTypeRefusal,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';

type TAddedPageCreation =
  | {
      isAdmitted: true;
      context: TTenantMembershipContext;
      type: TDocumentType;
    }
  | { isAdmitted: false; refusal: TNewContentDocumentResult };

export const admitAddedPageCreation = async (
  tenantId: string,
): Promise<TAddedPageCreation> => {
  const access = await admitContentDocumentAction(
    tenantId,
    CONTENT_SECTION.PAGES,
  );
  if (!access.isAdmitted) return access;

  const { context, types } = access;
  const typeRefusal = documentTypeRefusal(types, ADDED_PAGE_TYPE, {
    viewer: context.viewer,
    action: CONTENT_ACTION.CREATE,
  });
  if (typeRefusal) {
    return { isAdmitted: false, refusal: refusedNewDocument(typeRefusal) };
  }

  const type = findContentType(ADDED_PAGE_TYPE);

  return type?.kind === CONTENT_TYPE_KIND.DOCUMENT
    ? { isAdmitted: true, context, type }
    : {
        isAdmitted: false,
        refusal: refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND),
      };
};
