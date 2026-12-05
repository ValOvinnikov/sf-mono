import {
  mockLandingPageDocument,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockRedirectDocument } from '@platform/testing/content-editor/redirect-fixtures';
import {
  LANDING_PARENT_FIELD,
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_SOURCE_FIELD,
  SLUG_FIELD,
} from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import type {
  TRedirectWrites,
  TWrittenRedirect,
} from '@shinefold/db/queries/content-documents';
import type { TLandingPlacement } from '@shinefold/db/queries/content-rules';

const landingRedirectFaker = createMockFaker(8525);

const MOCK_OLD_LANDING_SLUG = landingRedirectFaker.lorem.slug();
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

const mockSlugValue = (current: string) => ({
  _type: SLUG_FIELD,
  current,
});

const mockSluggedLanding = (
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

export const MOCK_OLD_LANDING_PATH = `/${MOCK_OLD_LANDING_SLUG}`;
export const MOCK_NEW_LANDING_PATH = `/${MOCK_NEW_LANDING_SLUG}`;
export const MOCK_MOVED_LANDING = mockSluggedLanding(MOCK_NEW_LANDING_SLUG);
export const MOCK_PUBLISHED_LANDING = mockSluggedLanding(MOCK_OLD_LANDING_SLUG);
export const MOCK_MOVED_PLACEMENT = mockLandingPlacement({
  publishedChain: [MOCK_PUBLISHED_LANDING],
});
export const MOCK_CREATED_REDIRECT: TWrittenRedirect = {
  id: MOCK_EXISTING_REDIRECT_ID,
  before: undefined,
  after: mockRedirectDocument({
    [REDIRECT_SOURCE_FIELD]: MOCK_OLD_LANDING_PATH,
    [REDIRECT_DESTINATION_FIELD]: MOCK_NEW_LANDING_PATH,
  }),
};
export const MOCK_REDIRECT_WRITES: TRedirectWrites = {
  create: [],
  update: [],
  remove: [
    {
      id: MOCK_EXISTING_REDIRECT_ID,
      revision: MOCK_EXISTING_REDIRECT_REVISION,
    },
  ],
};
export const expectMovedLandingRedirectWrites = () =>
  expect.objectContaining({
    create: [
      expect.objectContaining({
        source: MOCK_OLD_LANDING_PATH,
        destination: MOCK_NEW_LANDING_PATH,
      }),
    ],
  });
