import { buildStarterCookieStatement } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { sanitizeLogMessage } from '@shinefold/insight';
import { COOKIE_STATEMENT_LOG } from '@worker/constants/cookie-statement';
import { PROVISIONING_UNIT_MAX_RETRIES } from '@worker/constants/provisioning';
import { seedPostgresCookieStatements } from '@worker/steps/seed-postgres-cookie-statements';
import { logger } from '@worker/utils/logger/logger';
import { seedPostgresContentDeps } from '@worker/utils/step-deps/step-deps';
import { createTenantWriteClient } from '@worker/utils/tenant-content/tenant-write-client';

import { isFinalStepAttempt, loadTenant } from './run-reported-step';

export async function ensureCookieStatementsSeeded(
  tenantId: string,
  locales: TLocaleIsoCode[],
): Promise<void> {
  'use step';

  try {
    const { contentSource } = await loadTenant(tenantId);
    if (isPostgresContentSource(contentSource)) {
      await seedPostgresCookieStatements(
        tenantId,
        locales,
        seedPostgresContentDeps,
      );
      return;
    }

    const transaction = (await createTenantWriteClient(tenantId)).transaction();
    for (const locale of locales) {
      transaction.createIfNotExists(buildStarterCookieStatement(locale));
    }
    await transaction.commit();
  } catch (error) {
    if (isFinalStepAttempt(error)) {
      logger.error(COOKIE_STATEMENT_LOG.SEED_FAILED, {
        tenantId,
        locales,
        error: sanitizeLogMessage(error),
      });
    }
    throw error;
  }
}

ensureCookieStatementsSeeded.maxRetries = PROVISIONING_UNIT_MAX_RETRIES;
