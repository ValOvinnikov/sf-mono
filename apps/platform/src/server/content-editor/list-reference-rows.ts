import 'server-only';

import { contentPreviewTitlePath } from '@platform/utils/content-document-title/content-document-title';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { mapToObj } from 'remeda';

const isDocumentType = (typeName: string) =>
  findContentType(typeName)?.kind === CONTENT_TYPE_KIND.DOCUMENT;

export const listReferenceRows = (tenantId: string, types: readonly string[]) =>
  queries.contentDocuments.listContentDocumentRows(
    tenantId,
    mapToObj(types.filter(isDocumentType), (type) => [
      type,
      contentPreviewTitlePath(type),
    ]),
  );
