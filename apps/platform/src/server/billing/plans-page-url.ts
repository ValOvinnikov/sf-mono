import 'server-only';

import { env } from '@platform/utils/env/env';
import { toPricingPageUrl } from '@platform/utils/pricing-page-url/pricing-page-url';

export const plansPageUrl = () =>
  toPricingPageUrl({
    marketingSiteUrl: env.MARKETING_SITE_URL,
    rootDomain: env.TENANT_ROOT_DOMAIN,
  });
