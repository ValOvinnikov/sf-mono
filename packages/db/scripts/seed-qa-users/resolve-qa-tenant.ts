import { LOCALE_ISO_CODES, TENANT_PLAN } from '@shinefold/config/constants';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import { getTenantOwnerEmail } from '@shinefold/db/queries/memberships';
import { getTenantByDomain } from '@shinefold/db/queries/tenant-domains';
import { getTenantEntitlements } from '@shinefold/db/queries/tenant-entitlement-grants/get-tenant-entitlements';
import { selectLiveLocalesWithin } from '@shinefold/db/queries/tenants/get-tenant-live-locales';
import { findUserByEmail } from '@shinefold/db/queries/users';
import type { TUser } from '@shinefold/db/schema/auth';
import type { TTenant } from '@shinefold/db/schema/tenants';

export type TQaTenant = {
  tenant: TTenant;
  owner: TUser;
  ownerEmail: string;
};

export async function resolveQaTenant(domain: string): Promise<TQaTenant> {
  const tenant = await getTenantByDomain(domain);
  if (!tenant) {
    throw new Error(
      `seed-qa-users: no tenant serves "${domain}"; nothing was written.`,
    );
  }

  const ownerEmail = await getTenantOwnerEmail(tenant.id);
  const owner = ownerEmail && (await findUserByEmail(ownerEmail));
  if (!ownerEmail || !owner) {
    throw new Error(
      `seed-qa-users: tenant "${tenant.name}" (${domain}) has no owner account yet; nothing was written.`,
    );
  }

  return { tenant, owner, ownerEmail };
}

export async function resolveQaTenantOnPostgres(
  domain: string,
): Promise<TQaTenant> {
  const qaTenant = await resolveQaTenant(domain);
  const { name, contentSource } = qaTenant.tenant;
  if (contentSource !== CONTENT_SOURCE.POSTGRES) {
    throw new Error(
      `seed-qa-users: tenant "${name}" (${domain}) keeps its content in ${contentSource}; move it with db:set-content-source first. Nothing was written.`,
    );
  }

  return qaTenant;
}

export async function resolvePostgresEditorQaTenant(
  domain: string,
): Promise<TQaTenant> {
  const qaTenant = await resolveQaTenantOnPostgres(domain);
  const { tenant } = qaTenant;
  const liveLocales = selectLiveLocalesWithin(
    tenant,
    await getTenantEntitlements(tenant),
  );
  if (
    tenant.plan !== TENANT_PLAN.GROWTH ||
    tenant.locale !== LOCALE_ISO_CODES.EN ||
    !liveLocales.includes(LOCALE_ISO_CODES.NL)
  ) {
    throw new Error(
      `seed-qa-users: the Postgres QA site must be on ${TENANT_PLAN.GROWTH} with ${LOCALE_ISO_CODES.EN} its default language and ${LOCALE_ISO_CODES.NL} live; "${tenant.name}" (${domain}) is not. Nothing was written.`,
    );
  }

  return qaTenant;
}
