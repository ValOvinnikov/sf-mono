import {
  CONTENT_LOOKUP_RULE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { listOtherDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOr,
  localeOr,
} from '@shinefold/db/queries/content-rules/document-fields';

export async function validateOnePerLanguage(
  tenantId: string,
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
): Promise<TContentRuleProblem[]> {
  const language = localeOr(document, defaultLanguage);
  const others = await listOtherDocumentsOfType(tenantId, document);

  return reportWhen(
    others.some((other) => languageOr(other, defaultLanguage) === language),
    {
      path: [],
      code: CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE,
      params: { language },
    },
  );
}
