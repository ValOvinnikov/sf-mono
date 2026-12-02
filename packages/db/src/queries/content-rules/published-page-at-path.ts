import {
  FIXED_PAGE_PATHS,
  LANDING_PARENT_FIELD,
  PAGINATED_INDEX_ROUTES,
  SLUG_PAGE_ROUTES,
} from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';

import { listDocumentsOfType } from './current-documents';
import { languageOrNone, readReferenceId, readSlug } from './document-fields';
import { toLandingAncestorChain } from './landing-ancestor-chain';
import { isAtOrBeneathPath } from './site-path';

const LANDING_TYPE = 'page_landing';
const PAGE_NUMBER = /^\d+$/;

function readPageNumber(segment: TMaybeUndefined<string>) {
  return segment && PAGE_NUMBER.test(segment) ? Number(segment) : undefined;
}

async function listPublishedPages(
  tenantId: string,
  type: string,
  language: string,
  slug: string,
) {
  const pages = await listDocumentsOfType(
    tenantId,
    type,
    CONTENT_COPY.PUBLISHED,
  );

  return {
    pages,
    matches: pages.filter(
      (page) => languageOrNone(page) === language && readSlug(page) === slug,
    ),
  };
}

async function hasLandingPage(
  tenantId: string,
  segments: readonly string[],
  language: string,
): Promise<boolean> {
  const slug = segments.at(-1);

  if (!slug) return false;

  const { pages, matches } = await listPublishedPages(
    tenantId,
    LANDING_TYPE,
    language,
    slug,
  );
  const expected = segments.slice(0, -1).reverse().join('/');

  return matches.some((landing) => {
    const parentId = readReferenceId(landing[LANDING_PARENT_FIELD]);
    const ancestors = parentId ? toLandingAncestorChain(pages, parentId) : [];

    return ancestors.map(readSlug).join('/') === expected;
  });
}

export async function hasPublishedPageAtPath(
  tenantId: string,
  path: string,
  language: string,
): Promise<boolean> {
  const segments = path.split('/').filter(Boolean);
  const pageNumber = readPageNumber(segments.at(-1));

  if (
    FIXED_PAGE_PATHS.includes(path) ||
    (!isUndefined(pageNumber) &&
      PAGINATED_INDEX_ROUTES.some((toPath) => toPath(pageNumber) === path))
  ) {
    return true;
  }

  const [, slug] = segments;
  const route = slug
    ? SLUG_PAGE_ROUTES.find(({ toPath }) =>
        isAtOrBeneathPath(path, toPath(slug)),
      )
    : undefined;

  if (!route || !slug) return hasLandingPage(tenantId, segments, language);

  const { pageType, toPath, isPaginated } = route;
  const isRoutable =
    path === toPath(slug) ||
    (isPaginated &&
      !isUndefined(pageNumber) &&
      path === toPath(slug, pageNumber));

  if (!isRoutable) return false;

  const { matches } = await listPublishedPages(
    tenantId,
    pageType,
    language,
    slug,
  );

  return hasLength(matches);
}
