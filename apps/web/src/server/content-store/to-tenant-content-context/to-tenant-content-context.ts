import type { TMaybeUndefined } from '@shinefold/config';
import {
  SANITY_PERSPECTIVE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import type { TTenantContentContext } from '@shinefold/service';
import { createStoreDocumentSource } from '@web/server/content-store/store-document-source/store-document-source';

export type TTenantRowContentContext = TTenantContentContext & {
  defaultLocale: TLocaleIsoCode;
};

const toPerspective = (isDraftPreview: boolean) =>
  isDraftPreview ? { perspective: SANITY_PERSPECTIVE.DRAFTS } : {};

export const toTenantContentContext = (
  row: TTenant,
  isDraftPreview: boolean,
): TMaybeUndefined<TTenantRowContentContext> => {
  const { id, locale, contentSource, contentVersion } = row;

  if (contentSource === CONTENT_SOURCE.POSTGRES) {
    return {
      tenantId: id,
      defaultLocale: locale,
      documentSource: createStoreDocumentSource(id, contentVersion),
      ...toPerspective(isDraftPreview),
    };
  }

  const credentials = queries.tenants.toTenantSanityCredentials(row);
  return credentials && { ...credentials, ...toPerspective(isDraftPreview) };
};
