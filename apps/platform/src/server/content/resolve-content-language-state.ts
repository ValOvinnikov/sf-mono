import 'server-only';

import type { TContentLanguageState } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import {
  contentLanguageTag,
  readContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TMaybeUndefined, TSearchParam } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

export const resolveContentLanguageState = (
  { tenant, viewer }: Pick<TTenantMembershipContext, 'tenant' | 'viewer'>,
  language: TSearchParam,
): TContentLanguageState => {
  const languages = {
    defaultLanguage: tenant.locale,
    offered: [tenant.locale, ...tenant.additionalLocales],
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
