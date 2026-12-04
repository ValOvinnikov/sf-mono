import 'server-only';

import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

export const tenantContentLanguages = ({
  locale,
  additionalLocales,
}: TPlatformTenant) => ({
  defaultLanguage: locale,
  languages: [locale, ...additionalLocales],
});
