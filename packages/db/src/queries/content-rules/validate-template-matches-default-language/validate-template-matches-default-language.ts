import {
  CONTENT_LOOKUP_RULE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { getDefaultLanguagePage } from '@shinefold/db/queries/content-rules/default-language-page';
import { readReferenceId } from '@shinefold/db/queries/content-rules/document-fields';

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

  return reportWhen(
    Boolean(defaultTemplateId) && defaultTemplateId !== templateId,
    {
      path: [TEMPLATE_FIELD],
      code: CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE,
      params: { language: defaultLanguage },
    },
  );
}
