import 'server-only';

import { TENANT_LOG } from '@platform/constants/tenant';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TMaybeUndefined } from '@shinefold/config';
import { queries } from '@shinefold/db';
import type { TCreateTenantDraftInput } from '@shinefold/db/queries/tenants';

export const writeTenantDraft = async (
  input: TCreateTenantDraftInput,
): Promise<TMaybeUndefined<string>> => {
  const { domain } = input;

  try {
    const result = await queries.tenants.createTenantDraft(input);
    if (result.ok) return result.data.id;

    logger.error(TENANT_LOG.CREATE_DRAFT_FAILED, {
      domain,
      error: result.error,
    });
  } catch (error) {
    logger.error(TENANT_LOG.CREATE_DRAFT_FAILED, {
      domain,
      ...toLoggableError(error),
    });
  }

  return undefined;
};
