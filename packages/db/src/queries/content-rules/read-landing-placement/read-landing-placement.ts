import { LANDING_PAGE_MAX_DEPTH } from '@shinefold/config/constants';
import type {
  TExistingRedirect,
  TLandingDescendant,
} from '@shinefold/config/content-model';
import {
  LANDING_PARENT_FIELD,
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_SOURCE_FIELD,
} from '@shinefold/config/content-model/fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { listContentDocuments } from '@shinefold/db/queries/content-documents/list-content-documents';
import { listDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOrNone,
  readPublishedReferenceIdOrNone,
  readSlug,
} from '@shinefold/db/queries/content-rules/document-fields';
import {
  LANDING_TYPE,
  toLandingAncestorChain,
} from '@shinefold/db/queries/content-rules/landing-ancestor-chain';
import {
  readRedirectAddress,
  REDIRECT_TYPE,
} from '@shinefold/db/queries/content-rules/redirects';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

export type TPlacedRedirect = TExistingRedirect & { revision: number };

export type TLandingPlacement = {
  publishedChain: TContentDocument[];
  parentChain: TContentDocument[];
  descendants: TLandingDescendant[];
  redirects: TPlacedRedirect[];
};

function descendantsOf(
  landings: readonly TContentDocument[],
  id: string,
  levelsLeft: number,
): TLandingDescendant[] {
  if (levelsLeft === 0) return [];

  return landings
    .filter(
      (landing) =>
        readPublishedReferenceIdOrNone(landing[LANDING_PARENT_FIELD]) === id,
    )
    .map((child) => ({
      slug: readSlug(child),
      children: descendantsOf(landings, child._id, levelsLeft - 1),
    }));
}

async function listRedirectsInLanguage(
  tenantId: string,
  language: string,
): Promise<TPlacedRedirect[]> {
  const entries = await listContentDocuments(
    tenantId,
    CONTENT_COPY.PUBLISHED,
    REDIRECT_TYPE,
  );

  return entries
    .filter(({ document }) => languageOrNone(document) === language)
    .map(({ document, revision }) => ({
      _id: document._id,
      source: readRedirectAddress(document, REDIRECT_SOURCE_FIELD),
      destination: readRedirectAddress(document, REDIRECT_DESTINATION_FIELD),
      revision,
    }));
}

export async function readLandingPlacement(
  tenantId: string,
  landingId: string,
  draftParentId: TMaybeUndefined<string>,
  language: string,
): Promise<TLandingPlacement> {
  const id = toPublishedId(landingId);
  const [landings, redirects] = await Promise.all([
    listDocumentsOfType(tenantId, LANDING_TYPE, CONTENT_COPY.PUBLISHED),
    listRedirectsInLanguage(tenantId, language),
  ]);

  return {
    publishedChain: toLandingAncestorChain(landings, id),
    parentChain: draftParentId
      ? toLandingAncestorChain(landings, toPublishedId(draftParentId))
      : [],
    descendants: descendantsOf(landings, id, LANDING_PAGE_MAX_DEPTH),
    redirects,
  };
}
