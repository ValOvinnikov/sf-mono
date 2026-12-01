import { getCookieStatementPage } from '@shinefold/service/features/pages/cookie-statement/adaptor/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createCookieStatementService() {
  return {
    v1: {
      getCookieStatementPage: safeAsync((tenant: TTenantContentContext) =>
        getCookieStatementPage(tenant),
      ),
    },
  };
}
