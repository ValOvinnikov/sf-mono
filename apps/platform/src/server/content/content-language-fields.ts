import 'server-only';

import { readTenantContentLanguage } from '@platform/server/content/resolve-content-language-state';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { LANGUAGE_FIELD } from '@shinefold/config/content-model';
import { z } from 'zod';

const languageTagSchema = z.string().optional().catch(undefined);

export const contentLanguageFields = (
  tenant: TPlatformTenant,
  language: unknown,
) => ({
  [LANGUAGE_FIELD]: readTenantContentLanguage(
    tenant,
    languageTagSchema.parse(language),
  ),
});
