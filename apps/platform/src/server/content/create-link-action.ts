'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import { isOutcomeSuccess } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { createContentDocumentAction } from './create-content-document-action';

export const createLinkAction = async (
  tenantId: string,
): Promise<TMaybeUndefined<string>> => {
  const result = await createContentDocumentAction(
    tenantId,
    CONTENT_SECTION.LINKS,
    LINK_DOCUMENT_TYPE,
  );

  return isOutcomeSuccess(result) ? result.id : undefined;
};
