import type { TAuthApp } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isDefined } from 'remeda';

import { grantQaUser } from './grant-qa-user';
import { replaceQaSession } from './qa-session';
import { listQaUsers } from './qa-users';
import type { TQaTenant } from './resolve-qa-tenant';
import { upsertQaUser } from './upsert-qa-user';

export type TSeededSession = {
  email: string;
  app: TAuthApp;
  tenant: TMaybeUndefined<string>;
  sessionToken: string;
};

export async function seedQaUsers(
  qaTenants: TQaTenant[],
  postgresQaTenant?: TQaTenant,
): Promise<TSeededSession[]> {
  const everyQaTenant = [...qaTenants, postgresQaTenant].filter(isDefined);
  const domainById = new Map(
    everyQaTenant.map(({ tenant }) => [tenant.id, tenant.primaryDomain]),
  );
  const seeded: TSeededSession[] = [];

  for (const { email, app, grant } of listQaUsers(
    qaTenants.map(({ tenant }) => tenant),
    postgresQaTenant?.tenant,
  )) {
    const { id } = await upsertQaUser(email);
    await grantQaUser(id, grant);
    seeded.push({
      email,
      app,
      tenant: 'tenantId' in grant ? domainById.get(grant.tenantId) : undefined,
      sessionToken: await replaceQaSession(id, app),
    });
  }

  return seeded;
}
