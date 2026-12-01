import { LOCALE_ISO_CODES, MODULE_PACK } from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';

export const mockContentModelContext = (
  overrides: Partial<TContentModelContext> = {},
): TContentModelContext => ({
  defaultLanguage: LOCALE_ISO_CODES.EN,
  liveLanguages: [LOCALE_ISO_CODES.EN],
  entitledModulePacks: [MODULE_PACK.CORE],
  enabledCapabilities: [],
  canLinkPlatformPlans: false,
  ...overrides,
});
