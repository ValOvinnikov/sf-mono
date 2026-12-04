import 'server-only';

import type { TContentLanguageState } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { tenantContentLanguages } from '@platform/server/content-editor/tenant-content-languages';
import {
  contentLanguageTag,
  readContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type {
  TLocaleBcp47Tag,
  TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TMaybeUndefined, TSearchParam } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

export const offeredContentLanguages = (tenant: TPlatformTenant) => {
  const { defaultLanguage, languages } = tenantContentLanguages(tenant);

  return { defaultLanguage, offered: languages };
};

export const readTenantContentLanguage = (
  tenant: TPlatformTenant,
  language: TSearchParam,
): TLocaleIsoCode =>
  readContentLanguageParam(language, offeredContentLanguages(tenant));

export const resolveContentLanguageState = (
  { tenant, viewer }: Pick<TTenantMembershipContext, 'tenant' | 'viewer'>,
  language: TSearchParam,
): TContentLanguageState => {
  const languages = {
    ...offeredContentLanguages(tenant),
    live: queries.tenants.selectLiveLocalesWithin(tenant, tenant.entitlements),
  };

  return {
    ...languages,
    current: readContentLanguageParam(language, languages),
    canUpgrade: viewer.isOwner,
  };
};

export const resolveContentLanguageTag = (
  context: Pick<TTenantMembershipContext, 'tenant' | 'viewer'>,
  language: TSearchParam,
): TMaybeUndefined<TLocaleBcp47Tag> =>
  contentLanguageTag(resolveContentLanguageState(context, language));
