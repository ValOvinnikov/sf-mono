import {
  CONTENT_LOOKUP_RULE,
  LEGAL_PAGE_KIND,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { LEGAL_PAGE_KIND_FIELD } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { listOtherDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOr,
  localeOr,
} from '@shinefold/db/queries/content-rules/document-fields';
import { isString } from '@shinefold/utils/primitives';

export async function validateUniqueLegalPageKind(
  tenantId: string,
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
): Promise<TContentRuleProblem[]> {
  const kind = document[LEGAL_PAGE_KIND_FIELD];

  if (!isString(kind) || !kind || kind === LEGAL_PAGE_KIND.OTHER) return [];

  const language = localeOr(document, defaultLanguage);
  const others = await listOtherDocumentsOfType(
    tenantId,
    document,
    CONTENT_COPY.PUBLISHED,
  );

  return reportWhen(
    others.some(
      (other) =>
        other[LEGAL_PAGE_KIND_FIELD] === kind &&
        languageOr(other, defaultLanguage) === language,
    ),
    {
      path: [LEGAL_PAGE_KIND_FIELD],
      code: CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND,
      params: { kind, language },
    },
  );
}
