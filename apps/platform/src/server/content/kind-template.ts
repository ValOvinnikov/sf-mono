import 'server-only';

import { templateTypeOf } from '@platform/utils/template-type-of/template-type-of';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { firstBy } from 'remeda';

const kindTemplateId = async (
  tenantId: string,
  templateType: string,
): Promise<TMaybeUndefined<string>> => {
  const templates = await queries.contentDocuments.listContentDocuments(
    tenantId,
    CONTENT_COPY.PUBLISHED,
    templateType,
  );
  const ids = templates.map(({ document }) => document._id);
  const pageCounts = await queries.contentDocuments.countTemplatePages(
    tenantId,
    ids,
    CONTENT_COPY.PUBLISHED,
  );

  return firstBy(ids, [(id) => pageCounts[id] ?? 0, 'desc']);
};

export const withKindTemplate = async <TDocument extends TContentDocument>(
  tenantId: string,
  document: TDocument,
): Promise<TDocument> => {
  const templateType = templateTypeOf(document._type);
  const templateId =
    templateType && (await kindTemplateId(tenantId, templateType));

  return templateId
    ? { ...document, [TEMPLATE_FIELD]: reference(templateId) }
    : document;
};
