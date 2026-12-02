import type { TMaybeUndefined } from '@shinefold/config';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { service, type TTranslationMap } from '@shinefold/service';
import { TRANSLATION_MAP_LOG } from '@web/constants/translation-map';
import { toHostTenantContentContext } from '@web/server/content-store/to-host-tenant-content-context/to-host-tenant-content-context';
import { logger } from '@web/utils/logger/logger';

export const getTenantTranslationMap = async (
  tenant: TTenant,
): Promise<TMaybeUndefined<TTranslationMap>> => {
  try {
    const context = await toHostTenantContentContext(tenant);
    if (!context) {
      return undefined;
    }

    const result =
      await service.global.translationMap.v1.getTranslationMap(context);
    if (!result.ok) {
      logger.error(TRANSLATION_MAP_LOG.FETCH_FAILED, { error: result.error });
      return undefined;
    }
    return result.data;
  } catch (error) {
    logger.error(TRANSLATION_MAP_LOG.FETCH_FAILED, { error });
    return undefined;
  }
};
