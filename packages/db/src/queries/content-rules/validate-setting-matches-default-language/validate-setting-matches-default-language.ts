import {
  type TLocaleIsoCode,
  CONTENT_LOOKUP_RULE,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { getDefaultLanguagePage } from '@shinefold/db/queries/content-rules/default-language-page';

type TSetting = { field: string; initialValue: boolean };

const SETTINGS_BY_TYPE: Readonly<Record<string, readonly TSetting[]>> = {
  page_landing: [
    { field: 'sectionNavigation', initialValue: false },
    { field: 'showPreviousNextLinks', initialValue: true },
    { field: 'showSubPagesInNavigation', initialValue: false },
    { field: 'showSectionNavigation', initialValue: true },
  ],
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
