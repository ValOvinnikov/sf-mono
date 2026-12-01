import {
  CONTENT_LOOKUP_RULE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { LANDING_SECTION_SETTINGS } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { getDefaultLanguagePage } from '@shinefold/db/queries/content-rules/default-language-page';

const SETTINGS_BY_TYPE: Readonly<
  Record<string, typeof LANDING_SECTION_SETTINGS>
> = {
  page_landing: LANDING_SECTION_SETTINGS,
};

export async function validateSettingMatchesDefaultLanguage(
  tenantId: string,
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
): Promise<TContentRuleProblem[]> {
  const settings = SETTINGS_BY_TYPE[document._type];
  const defaultPage = settings
    ? await getDefaultLanguagePage(tenantId, document, defaultLanguage)
    : undefined;

  if (!settings || !defaultPage) return [];

  return settings
    .filter(
      ({ field, initialValue }) =>
        (document[field] ?? initialValue) !==
        (defaultPage[field] ?? initialValue),
    )
    .map(({ field }) => ({
      path: [field],
      code: CONTENT_LOOKUP_RULE.SETTING_MATCHES_DEFAULT_LANGUAGE,
      params: { language: defaultLanguage },
    }));
}
