import type { TLocaleIsoCode, TMaybeUndefined } from '@shinefold/config';
import type { TTenant } from '@shinefold/db/schema/tenants';
import type { TTenantContentContext } from '@shinefold/service';
import { hasDraftPreviewToken } from '@web/server/draft-preview/has-draft-preview-token/has-draft-preview-token';
import { toSanityContext } from '@web/server/request-context/to-sanity-context/to-sanity-context';
import { isOperatorSuspended } from '@web/server/tenant/operator-suspension/operator-suspension';
import { isTenantServable } from '@web/server/tenant/resolve-tenant/resolve-tenant';
import { toTenantBaseUrl } from '@web/server/tenant/tenant-base-url/tenant-base-url';
import { selectTenantLiveLocales } from '@web/server/tenant/tenant-live-locales/tenant-live-locales';
import { notFound } from 'next/navigation';

export type TRequestContext = {
  tenantId: TMaybeUndefined<string>;
  tenantName: TMaybeUndefined<string>;
  locale: TLocaleIsoCode;
  sanityContext: TTenantContentContext;
  metadataBase: TMaybeUndefined<URL>;
  defaultLocale: TMaybeUndefined<TLocaleIsoCode>;
  liveLocales: TMaybeUndefined<TLocaleIsoCode[]>;
  isOperatorSuspended: boolean;
  isDraftPreview: boolean;
};

const toMetadataBase = (
  row: TMaybeUndefined<TTenant>,
): TMaybeUndefined<URL> => {
  const isServable = row && !row.deprovisionedAt && isTenantServable(row);
  const baseUrl = toTenantBaseUrl(isServable ? row : undefined);

  return baseUrl ? new URL(baseUrl) : undefined;
};

export const buildRequestContext = async (
  loadTenantRow: () => Promise<TMaybeUndefined<TTenant>>,
  tenantId: TMaybeUndefined<string>,
  locale: TLocaleIsoCode,
  isDraftPreview: boolean,
): Promise<TRequestContext> => {
  if (isDraftPreview && !(tenantId && (await hasDraftPreviewToken(tenantId)))) {
    notFound();
  }
  const row = await loadTenantRow();

  return {
    tenantId,
    tenantName: row?.name,
    locale,
    sanityContext: {
      ...toSanityContext(tenantId, row, isDraftPreview),
      locale,
    },
    metadataBase: toMetadataBase(row),
    defaultLocale: row?.locale,
    liveLocales: row && (await selectTenantLiveLocales(row)),
    isOperatorSuspended: Boolean(row && isOperatorSuspended(row)),
    isDraftPreview,
  };
};
