import {
  type TLocaleIsoCode,
  CONTENT_LOOKUP_RULE,
  LEGAL_PAGE_KIND,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { listOtherDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOr,
  localeOr,
} from '@shinefold/db/queries/content-rules/document-fields';
import { isString } from '@shinefold/utils/primitives';

const KIND_FIELD = 'kind';

export async function validateUniqueLegalPageKind(
  tenantId: string,
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
): Promise<TContentRuleProblem[]> {
  const kind = document[KIND_FIELD];

  if (!isString(kind) || !kind || kind === LEGAL_PAGE_KIND.OTHER) return [];

  const language = localeOr(document, defaultLanguage);
  const others = await listOtherDocumentsOfType(
    tenantId,
    document,
    CONTENT_COPY.PUBLISHED,
  );
  const hasClash = others.some(
    (other) =>
      other[KIND_FIELD] === kind &&
      languageOr(other, defaultLanguage) === language,
  );

  return hasClash
    ? [
        {
          path: [KIND_FIELD],
          code: CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND,
          params: { kind, language },
        },
      ]
    : [];
}
