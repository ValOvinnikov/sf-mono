import {
  HTTP_STATUS,
  type THttpStatus,
  type TMaybeNull,
  type TMaybeUndefined,
} from '@shinefold/config';
import { queries } from '@shinefold/db';
import type { TAiAssistsClaim } from '@shinefold/db/queries/ai-assists/claim-ai-assists';
import type { TTenantContentContext } from '@shinefold/service';
import { GENERATE_SKIM_LOG } from '@web/constants/generate-skim';
import type { TTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { logger } from '@web/utils/logger/logger';

export type TSkimRefusal = { message: string; status: THttpStatus };

type TSkimWriteGate =
  | {
      isAllowed: true;
      tenant: TTenantWriteContext['tenant'];
      claim: TMaybeNull<TAiAssistsClaim>;
    }
  | { isAllowed: false; refusal: TSkimRefusal };

const refuse = (message: string, status: THttpStatus): TSkimWriteGate => ({
  isAllowed: false,
  refusal: { message, status },
});

const refuseInactive = (): TSkimWriteGate =>
  refuse(
    'The requesting tenant is not permitted to write.',
    HTTP_STATUS.FORBIDDEN,
  );

const claimGeneration = async (
  postId: TMaybeUndefined<string>,
  tenantId: string,
  tenant: TTenantContentContext,
  assists: number,
): Promise<TSkimWriteGate> => {
  let claim: TMaybeNull<TAiAssistsClaim>;
  try {
    claim = await queries.aiAssists.claimAiAssists(tenantId, assists);
  } catch (error) {
    logger.error(GENERATE_SKIM_LOG.CLAIM_FAILED, { postId, tenantId, error });
    return refuse(
      'Failed to check the AI assists allowance.',
      HTTP_STATUS.SERVICE_UNAVAILABLE,
    );
  }
  if (!claim) {
    logger.info(GENERATE_SKIM_LOG.ALLOWANCE_USED, { postId, tenantId });
    return refuseInactive();
  }

  return { isAllowed: true, tenant, claim };
};

export const gateSkimWrite = async (
  postId: TMaybeUndefined<string>,
  { tenant, tenantId, isActive }: TTenantWriteContext,
  assists = 1,
): Promise<TSkimWriteGate> => {
  if (!tenantId) {
    return { isAllowed: true, tenant, claim: null };
  }
  if (!tenant) {
    logger.error(GENERATE_SKIM_LOG.TENANT_WRITE_CREDENTIALS_MISSING, {
      postId,
      tenantId,
    });
    return refuse(
      'The requesting tenant has no usable Sanity write credentials.',
      HTTP_STATUS.SERVICE_UNAVAILABLE,
    );
  }
  if (!isActive) {
    logger.warn(GENERATE_SKIM_LOG.TENANT_NOT_ACTIVE, { postId, tenantId });
    return refuseInactive();
  }

  return claimGeneration(postId, tenantId, tenant, assists);
};

export const releaseSkimGeneration = async (
  claim: TMaybeNull<TAiAssistsClaim>,
  postId: TMaybeUndefined<string>,
): Promise<void> => {
  if (!claim) return;

  try {
    await queries.aiAssists.releaseAiAssists(claim);
  } catch (error) {
    logger.error(GENERATE_SKIM_LOG.CLAIM_RELEASE_FAILED, {
      postId,
      tenantId: claim.tenantId,
      error,
    });
  }
};
