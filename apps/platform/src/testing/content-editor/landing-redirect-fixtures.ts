import {
  mockLandingPageDocument,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  LANDING_PARENT_FIELD,
  SLUG_FIELD,
} from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import type { TLandingPlacement } from '@shinefold/db/queries/content-rules';

const landingRedirectFaker = createMockFaker(8525);

export const MOCK_OLD_LANDING_SLUG = landingRedirectFaker.lorem.slug();
export const MOCK_NEW_LANDING_SLUG = landingRedirectFaker.lorem.slug();
export const MOCK_PARENT_LANDING_SLUG = landingRedirectFaker.lorem.slug();
export const MOCK_CHILD_LANDING_SLUG = landingRedirectFaker.lorem.slug();
export const MOCK_PARENT_LANDING_ID = mockPageId();
export const MOCK_EXISTING_REDIRECT_ID = mockPageId();
export const MOCK_EXISTING_REDIRECT_REVISION = landingRedirectFaker.number.int({
  min: 1,
  max: 50,
});
export const MOCK_OTHER_REDIRECT_SOURCE = `/${landingRedirectFaker.lorem.slug()}`;

export const mockSlugValue = (current: string) => ({
  _type: SLUG_FIELD,
  current,
});

export const mockSluggedLanding = (
  slug: string,
  overrides: Partial<TContentDocument> = {},
): TContentDocument =>
  mockLandingPageDocument({ [SLUG_FIELD]: mockSlugValue(slug), ...overrides });

export const MOCK_PARENT_LANDING = mockSluggedLanding(
  MOCK_PARENT_LANDING_SLUG,
  { _id: MOCK_PARENT_LANDING_ID },
);

export const mockChildOfParentLanding = (slug: string): TContentDocument =>
  mockSluggedLanding(slug, {
    [LANDING_PARENT_FIELD]: mockReference(MOCK_PARENT_LANDING_ID),
  });

export const mockLandingPlacement = (
  overrides: Partial<TLandingPlacement> = {},
): TLandingPlacement => ({
  publishedChain: [],
  parentChain: [],
  descendants: [],
  redirects: [],
  ...overrides,
});
