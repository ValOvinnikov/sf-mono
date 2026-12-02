import type { TTenant } from '@shinefold/db/schema/tenants';
import { unarchiveSanityProject } from '@shinefold/db/utils/sanity-management-client/sanity-project-lifecycle';
import { createTenantSanityProject } from '@worker/steps/create-sanity-project';
import type { TProvisionEnv } from '@worker/utils/provision-env/provision-env';

export async function ensureSanityProject(
  tenant: TTenant,
  env: TProvisionEnv,
): Promise<TTenant> {
  if (tenant.sanityProjectId) {
    await unarchiveSanityProject({
      token: env.sanityManagementToken,
      projectId: tenant.sanityProjectId,
    });
  }

  const project = await createTenantSanityProject(tenant, env);
  return { ...tenant, ...project };
}
