import 'server-only';

import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  CONTENT_TYPE_KIND,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import {
  buildNewDocument,
  findContentType,
  LANGUAGE_FIELD,
  TEMPLATE_FIELD,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TTranslationDocument } from '@shinefold/db/queries/content-documents/create-content-document-translation';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import { omit, pick } from 'remeda';

const translationTemplate = async (
  tenant: TPlatformTenant,
  source: TContentDocument,
): Promise<Partial<TContentDocument>> => {
  const defaultLanguagePage = await queries.contentRules.getDefaultLanguagePage(
    tenant.id,
    source,
    tenant.locale,
  );
  const template =
    defaultLanguagePage?.[TEMPLATE_FIELD] ?? source[TEMPLATE_FIELD];

  return isUndefined(template) ? {} : { [TEMPLATE_FIELD]: template };
};

export const buildTranslationDocument = async (
  tenant: TPlatformTenant,
  source: TContentDocument,
  id: string,
  language: TLocaleIsoCode,
): Promise<TTranslationDocument> => {
  const type = findContentType(source._type);
  const notCopied =
    type?.kind === CONTENT_TYPE_KIND.DOCUMENT
      ? type.fields
          .filter(
            ({ isCopiedToTranslation }) => isCopiedToTranslation === false,
          )
          .map(({ name }) => name)
      : [];
  const defaults =
    type?.kind === CONTENT_TYPE_KIND.DOCUMENT && hasLength(notCopied)
      ? buildNewDocument(
          type,
          await buildContentModelContext(tenant),
          findContentType,
        )
      : {};

  return {
    ...omit(source, notCopied),
    ...pick(defaults, notCopied),
    ...(await translationTemplate(tenant, source)),
    _id: id,
    [LANGUAGE_FIELD]: language,
  };
};
