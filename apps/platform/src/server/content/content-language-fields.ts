import 'server-only';

import { offeredContentLanguages } from '@platform/server/content/resolve-content-language-state';
import { readContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { LANGUAGE_FIELD } from '@shinefold/config/content-model';
import { z } from 'zod';

const languageTagSchema = z.string().optional().catch(undefined);

export const contentLanguageFields = (
  tenant: TPlatformTenant,
  language: unknown,
) => ({
  [LANGUAGE_FIELD]: readContentLanguageParam(
    languageTagSchema.parse(language),
    offeredContentLanguages(tenant),
  ),
});
