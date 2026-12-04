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
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import type { TTranslationDocument } from '@shinefold/db/queries/content-documents/create-content-document-translation';
import { hasLength } from '@shinefold/utils/primitives';
import { omit, pick } from 'remeda';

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
    _id: id,
    [LANGUAGE_FIELD]: language,
  };
};
