import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { CAPABILITY } from '@shinefold/config';

export const tenantHasNewsletter = ({
  entitlements: { capabilities },
}: TPlatformTenant): boolean => capabilities.includes(CAPABILITY.NEWSLETTER);
