import {
  type TLocaleIsoCode,
  CONTENT_LOOKUP_RULE,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { getDefaultLanguagePage } from '@shinefold/db/queries/content-rules/default-language-page';
import { readReferenceId } from '@shinefold/db/queries/content-rules/document-fields';

const TEMPLATE_FIELD = 'template';

export async function validateTemplateMatchesDefaultLanguage(
  tenantId: string,
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
): Promise<TContentRuleProblem[]> {
  const templateId = readReferenceId(document[TEMPLATE_FIELD]);

  if (!templateId) return [];

  const defaultPage = await getDefaultLanguagePage(
    tenantId,
    document,
    defaultLanguage,
  );
  const defaultTemplateId = readReferenceId(defaultPage?.[TEMPLATE_FIELD]);

  return !defaultTemplateId || defaultTemplateId === templateId
    ? []
    : [
        {
          path: [TEMPLATE_FIELD],
          code: CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE,
          params: { language: defaultLanguage },
        },
      ];
}
