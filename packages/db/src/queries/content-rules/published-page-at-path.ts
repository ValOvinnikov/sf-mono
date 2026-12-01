import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { LANDING_PARENT_FIELD } from '@shinefold/config/content-model/fields';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasLength } from '@shinefold/utils/primitives';

import { listDocumentsOfType } from './current-documents';
import { languageOrNone, readReferenceId, readSlug } from './document-fields';
import { toLandingAncestorChain } from './landing-ancestor-chain';

const FIXED_ROUTE =
  /^\/(?:blog(?:\/page\/\d+)?|topics|tags|account|bookmarks)?$/;

const PAGINATION_SEGMENT = 'page';
const PAGE_NUMBER = /^\d+$/;
const LANDING_TYPE = 'page_landing';

const SLUG_ROUTE: Readonly<Record<string, string>> = {
  blog: POST_PAGE_TYPE,
  topics: 'page_topic',
  tags: 'page_tag',
};

const PAGINATED_SLUG_ROUTES = new Set(['page_topic', 'page_tag']);

function isPagination(segments: readonly string[]): boolean {
  const [segment, pageNumber, ...rest] = segments;

  return (
    segment === PAGINATION_SEGMENT &&
    PAGE_NUMBER.test(pageNumber ?? '') &&
    !hasLength(rest)
  );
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
  if (FIXED_ROUTE.test(path)) return true;

  const segments = path.split('/').filter(Boolean);
  const [base, slug, ...rest] = segments;
  const type = base ? SLUG_ROUTE[base] : undefined;

  if (!type || !slug) return hasLandingPage(tenantId, segments, language);

  const isRoutable =
    !hasLength(rest) || (PAGINATED_SLUG_ROUTES.has(type) && isPagination(rest));

  if (!isRoutable) return false;

  const { matches } = await listPublishedPages(tenantId, type, language, slug);

  return hasLength(matches);
}
