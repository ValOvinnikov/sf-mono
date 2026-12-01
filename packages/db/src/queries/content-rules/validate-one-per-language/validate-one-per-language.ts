import {
  type TLocaleIsoCode,
  CONTENT_LOOKUP_RULE,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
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
  const hasClash = others.some(
    (other) => languageOr(other, defaultLanguage) === language,
  );

  return hasClash
    ? [
        {
          path: [],
          code: CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE,
          params: { language },
        },
      ]
    : [];
}
