import type { TMaybeUndefined, TOutcome, TTenantPlan } from '@shinefold/config';
import { getDb } from '@shinefold/db/client';
import { TENANT_DETAILS_UPDATE_OUTCOME } from '@shinefold/db/constants';
import { tenantDomains } from '@shinefold/db/schema/tenant-domains';
import { tenants, type TTenant } from '@shinefold/db/schema/tenants';
import { isValidDomain } from '@shinefold/db/utils/is-valid-domain/is-valid-domain';
import { normalizeLocaleCode } from '@shinefold/db/utils/normalize-locale-code/normalize-locale-code';
import { isUndefined } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { eq } from 'drizzle-orm';

import {
  applyOwnerEmailChange,
  findOwnerEmailChange,
  type TOwnerEmailChange,
  type TOwnerEmailRefusal,
} from './owner-email-change';
import {
  provisioningRefusal,
  type TProvisioningRefusal,
} from './provisioning-refusal';
import { renameTenantDomain } from './rename-tenant-domain';
import { tenantDetailsFields } from './tenant-details-fields';
import {
  restoreTenantDetailsRow,
  writeTenantDetailsRow,
} from './write-tenant-details-row';

export type TUpdateTenantDetailsInput = {
  name: string;
  primaryDomain: string;
  plan: TTenantPlan;
  locale: string;
  ownerEmail?: string;
};

const OUTCOME = TENANT_DETAILS_UPDATE_OUTCOME;

export type TUpdateTenantDetailsResult =
  | {
      outcome: typeof OUTCOME.UPDATED;
      tenant: TTenant;
      previousOwnerEmail: TMaybeUndefined<string>;
    }
  | TOutcome<typeof OUTCOME.DOMAIN_TAKEN>
  | TOutcome<typeof OUTCOME.DOMAIN_INVALID>
  | TProvisioningRefusal
  | TOwnerEmailRefusal
  | TOutcome<typeof OUTCOME.OWNS_FREE_TENANT>;

// Domain conflicts are pre-checked so the caller gets a typed outcome, not a unique-constraint throw.
export async function updateTenantDetails(
  tenantId: string,
  input: TUpdateTenantDetailsInput,
): Promise<TUpdateTenantDetailsResult> {
  if (!isValidDomain(input.primaryDomain)) {
    return toOutcome(OUTCOME.DOMAIN_INVALID);
  }

  const db = getDb();

  const [existing] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, tenantId));

  if (!existing) {
    throw new Error(
      `updateTenantDetails: no tenant found for id "${tenantId}".`,
    );
  }

  const details = tenantDetailsFields({
    ...input,
    locale: normalizeLocaleCode(input.locale),
  });

  const refusal = provisioningRefusal(details, existing);
  if (refusal) return refusal;

  if (input.primaryDomain !== existing.primaryDomain) {
    const [domainConflict] = await db
      .select({ id: tenantDomains.id })
      .from(tenantDomains)
      .where(eq(tenantDomains.domain, input.primaryDomain));

    if (domainConflict) {
      return toOutcome(OUTCOME.DOMAIN_TAKEN);
    }
  }

  let ownerEmailChange: TMaybeUndefined<TOwnerEmailChange>;

  if (!isUndefined(input.ownerEmail)) {
    const found = await findOwnerEmailChange(tenantId, input.ownerEmail);
    if (found && 'outcome' in found) return found;
    ownerEmailChange = found;
  }

  const written = await writeTenantDetailsRow(tenantId, {
    details,
    status: existing.status,
    clearsUnsentReinvite: !isUndefined(ownerEmailChange),
  });
  if ('outcome' in written) return written;
  const { tenant, unlockedMembershipIds } = written;

  const domainChanged = input.primaryDomain !== existing.primaryDomain;

  if (domainChanged) {
    try {
      const isRenamed = await renameTenantDomain(
        tenantId,
        existing.primaryDomain,
        input.primaryDomain,
      );

      if (!isRenamed) {
        throw new Error(
          `updateTenantDetails: no tenant_domains row matched tenant "${tenantId}"'s previous primary domain "${existing.primaryDomain}".`,
        );
      }
    } catch (error) {
      await restoreTenantDetailsRow(tenantId, existing, unlockedMembershipIds);
      throw error;
    }
  }

  if (ownerEmailChange) {
    try {
      await applyOwnerEmailChange(ownerEmailChange);
    } catch (error) {
      if (domainChanged) {
        await renameTenantDomain(
          tenantId,
          input.primaryDomain,
          existing.primaryDomain,
        );
      }
      await restoreTenantDetailsRow(tenantId, existing, unlockedMembershipIds);
      throw error;
    }
  }

  return {
    outcome: OUTCOME.UPDATED,
    tenant,
    previousOwnerEmail: ownerEmailChange?.previousEmail,
  };
}
