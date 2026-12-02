import 'server-only';

import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { notFound } from 'next/navigation';

export const resolveStudioTenant =
  <T extends { tenant: TPlatformTenant }>(resolveTenant: () => Promise<T>) =>
  async (): Promise<T> => {
    const context = await resolveTenant();

    if (isPostgresContentSource(context.tenant.contentSource)) notFound();

    return context;
  };
