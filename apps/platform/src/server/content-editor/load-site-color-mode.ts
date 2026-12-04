import 'server-only';

import { lookFormValuesOrDefaults } from '@platform/utils/to-look-form-values/to-look-form-values';
import type { TColorMode } from '@shinefold/config';
import { queries } from '@shinefold/db';

export const loadSiteColorMode = async (
  tenantId: string,
): Promise<TColorMode> =>
  lookFormValuesOrDefaults(await queries.siteConfig.getSiteConfig(tenantId))
    .colorMode;
