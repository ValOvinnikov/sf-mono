'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';

import type { TNewContentDocumentResult } from './content-document-action-input';
import { createContentDocumentAction } from './create-content-document-action';

export const createLinkAction = async (
  tenantId: string,
): Promise<TNewContentDocumentResult> =>
  createContentDocumentAction(
    tenantId,
    CONTENT_SECTION.LINKS,
    LINK_DOCUMENT_TYPE,
  );
