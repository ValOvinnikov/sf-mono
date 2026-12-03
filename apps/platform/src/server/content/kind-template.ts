import 'server-only';

import { FIELD_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  TEMPLATE_FIELD,
} from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { firstBy } from 'remeda';

const templateTypeOf = (typeName: string): TMaybeUndefined<string> => {
  const type = findContentType(typeName);
  const field =
    type && 'fields' in type
      ? type.fields.find(({ name }) => name === TEMPLATE_FIELD)
      : undefined;

  return field?.kind === FIELD_KIND.REFERENCE ? field.to[0] : undefined;
};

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
