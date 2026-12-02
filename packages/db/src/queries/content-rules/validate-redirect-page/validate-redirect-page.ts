import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import {
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_IS_AUTOMATIC_FIELD,
  REDIRECT_SOURCE_FIELD,
} from '@shinefold/config/content-model/fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { getContentDocument } from '@shinefold/db/queries/content-documents/get-content-document';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { hasPublishedPageAtPath } from '@shinefold/db/queries/content-rules/published-page-at-path';
import { readRedirectAddress } from '@shinefold/db/queries/content-rules/redirects';
import { isString } from '@shinefold/utils/primitives';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

const AUTOMATIC_REDIRECT_FIELDS = [
  REDIRECT_SOURCE_FIELD,
  REDIRECT_DESTINATION_FIELD,
] as const;

async function findPageAtAddress(
  tenantId: string,
  document: TContentDocument,
  field: string,
): Promise<TMaybeUndefined<boolean>> {
  const address = readRedirectAddress(document, field);
  const { language } = document;

  if (!address || !isString(language)) return undefined;

  return hasPublishedPageAtPath(tenantId, address, language);
}

export async function validateRedirectDestinationPublished(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const hasPage = await findPageAtAddress(
    tenantId,
    document,
    REDIRECT_DESTINATION_FIELD,
  );

  return reportWhen(hasPage === false, {
    path: [REDIRECT_DESTINATION_FIELD],
    code: CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_PUBLISHED,
    params: {},
  });
}

export async function validateRedirectSourceNotShadowed(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const hasPage = await findPageAtAddress(
    tenantId,
    document,
    REDIRECT_SOURCE_FIELD,
  );

  return reportWhen(hasPage === true, {
    path: [REDIRECT_SOURCE_FIELD],
    code: CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_SHADOWED,
    params: {},
  });
}

export async function validateAutomaticRedirectUnchanged(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  if (document[REDIRECT_IS_AUTOMATIC_FIELD] !== true) return [];

  const entry = await getContentDocument(
    tenantId,
    toPublishedId(document._id),
    CONTENT_COPY.PUBLISHED,
  );

  if (!entry) return [];

  const { document: published } = entry;

  return AUTOMATIC_REDIRECT_FIELDS.filter((field) => {
    const publishedAddress = readRedirectAddress(published, field);

    return (
      publishedAddress &&
      publishedAddress !== readRedirectAddress(document, field)
    );
  }).map((field) => ({
    path: [field],
    code: CONTENT_LOOKUP_RULE.AUTOMATIC_REDIRECT_UNCHANGED,
    params: {},
  }));
}
