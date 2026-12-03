import 'server-only';

import { contentTitlePathsByType } from '@platform/utils/content-document-title/content-document-title';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

const isDocumentType = (typeName: string) =>
  findContentType(typeName)?.kind === CONTENT_TYPE_KIND.DOCUMENT;

export const documentTitlePathsByType = (types: readonly string[]) =>
  contentTitlePathsByType(types.filter(isDocumentType));

export const listContentRows = (tenantId: string, types: readonly string[]) =>
  queries.contentDocuments.listContentDocumentRows(
    tenantId,
    documentTitlePathsByType(types),
  );
