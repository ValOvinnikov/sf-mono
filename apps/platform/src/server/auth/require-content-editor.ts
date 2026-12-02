import 'server-only';

import { canEditContent } from '@platform/utils/can-edit-content/can-edit-content';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import {
  requireTenantMembership,
  type TTenantMembershipContext,
} from './require-tenant-membership';
import { resolveDashboardTenant } from './resolve-dashboard-tenant';

export const requireContentEditor = cache(
  async (tenantId: string): Promise<TTenantMembershipContext> => {
    const context = await requireTenantMembership(tenantId);
    const { tenant, membership } = context;

    if (!canEditContent(tenant.contentSource, membership.role)) {
      notFound();
    }

    return context;
  },
);

export const requireDashboardContentEditor =
  async (): Promise<TTenantMembershipContext> => {
    const { tenant } = await resolveDashboardTenant();

    return requireContentEditor(tenant.id);
  };
