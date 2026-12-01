import { getReferencingModuleIds } from '@shinefold/service/features/entities/modules/adaptor/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createModulesService() {
  return {
    v1: {
      getReferencingModuleIds: safeAsync(
        (documentId: string, tenant: TTenantContentContext) =>
          getReferencingModuleIds(documentId, tenant),
      ),
    },
  };
}
