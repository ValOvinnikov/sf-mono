import 'server-only';

import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  buildNewDocument,
  findContentType,
  LANGUAGE_FIELD,
  type TDocumentType,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

import { type TKindTemplateCreator, withKindTemplate } from './kind-template';

export const buildNewKindDocument = async (
  {
    tenant,
    ...creator
  }: Omit<TKindTemplateCreator, 'tenant'> & {
    tenant: TPlatformTenant;
  },
  type: TDocumentType,
  id: string,
  extraFields: Record<string, unknown> = {},
): Promise<TContentDocument> => {
  const modelContext = await buildContentModelContext(tenant);
  const hasLanguage = type.fields.some(({ name }) => name === LANGUAGE_FIELD);

  return withKindTemplate(
    { tenant, ...creator },
    {
      ...buildNewDocument(type, modelContext, findContentType),
      ...(hasLanguage && { [LANGUAGE_FIELD]: modelContext.defaultLanguage }),
      ...extraFields,
      _type: type.name,
      _id: id,
    },
  );
};
