import {
  MOCK_CHILD_LANDING_SLUG,
  MOCK_EXISTING_REDIRECT_ID,
  MOCK_EXISTING_REDIRECT_REVISION,
  MOCK_MOVED_LANDING,
  MOCK_NEW_LANDING_PATH,
  MOCK_NEW_LANDING_SLUG,
  MOCK_OLD_LANDING_PATH,
  MOCK_PUBLISHED_LANDING,
  MOCK_OTHER_REDIRECT_SOURCE,
  MOCK_PARENT_LANDING,
  MOCK_PARENT_LANDING_ID,
  MOCK_PARENT_LANDING_SLUG,
  mockChildOfParentLanding,
  mockLandingPlacement,
} from '@platform/testing/content-editor/landing-redirect-fixtures';
import { mockCtaModuleDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES, REDIRECT_STATUS } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { planLandingRedirectWrites } from './plan-landing-redirect-writes';

vi.mock('@shinefold/db');

const { readLandingPlacement } = vi.mocked(queries.contentRules);

const existingRedirect = (destination: string, source: string) => ({
  _id: MOCK_EXISTING_REDIRECT_ID,
  source,
  destination,
  revision: MOCK_EXISTING_REDIRECT_REVISION,
});

const plan = (landing = MOCK_MOVED_LANDING) =>
  planLandingRedirectWrites(MOCK_TENANT_ID, [landing]);

describe(planLandingRedirectWrites, () => {
  beforeEach(() => {
    readLandingPlacement.mockResolvedValue(
      mockLandingPlacement({ publishedChain: [MOCK_PUBLISHED_LANDING] }),
    );
  });

  it('adds a permanent automatic redirect from the old address to the new one', async () => {
    await expect(plan()).resolves.toEqual({
      create: [
        {
          id: expect.any(String),
          language: LOCALE_ISO_CODES.EN,
          source: MOCK_OLD_LANDING_PATH,
          destination: MOCK_NEW_LANDING_PATH,
          isPrefix: false,
          status: REDIRECT_STATUS.PERMANENT,
          isAutomatic: true,
        },
      ],
      update: [],
      remove: [],
    });
  });

  it('reads the placement in the page’s language, under its new parent', async () => {
    await plan(mockChildOfParentLanding(MOCK_NEW_LANDING_SLUG));

    expect(readLandingPlacement).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_MOVED_LANDING._id,
      MOCK_PARENT_LANDING_ID,
      LOCALE_ISO_CODES.EN,
    );
  });

  it('builds the new address from the new parent’s published chain', async () => {
    readLandingPlacement.mockResolvedValue(
      mockLandingPlacement({
        publishedChain: [MOCK_PUBLISHED_LANDING],
        parentChain: [MOCK_PARENT_LANDING],
      }),
    );

    const planned = await plan(mockChildOfParentLanding(MOCK_NEW_LANDING_SLUG));

    expect(planned?.create).toEqual([
      expect.objectContaining({
        source: MOCK_OLD_LANDING_PATH,
        destination: `/${MOCK_PARENT_LANDING_SLUG}/${MOCK_NEW_LANDING_SLUG}`,
      }),
    ]);
  });

  it('covers the old addresses of its sub-pages with one redirect', async () => {
    readLandingPlacement.mockResolvedValue(
      mockLandingPlacement({
        publishedChain: [MOCK_PUBLISHED_LANDING],
        descendants: [{ slug: MOCK_CHILD_LANDING_SLUG }],
      }),
    );

    const planned = await plan();

    expect(planned?.create).toEqual([
      expect.objectContaining({
        source: MOCK_OLD_LANDING_PATH,
        isPrefix: true,
      }),
    ]);
  });

  it('points a redirect to the old address at the new one, at its revision', async () => {
    readLandingPlacement.mockResolvedValue(
      mockLandingPlacement({
        publishedChain: [MOCK_PUBLISHED_LANDING],
        redirects: [
          existingRedirect(MOCK_OLD_LANDING_PATH, MOCK_OTHER_REDIRECT_SOURCE),
        ],
      }),
    );

    const planned = await plan();

    expect(planned?.update).toEqual([
      {
        id: MOCK_EXISTING_REDIRECT_ID,
        revision: MOCK_EXISTING_REDIRECT_REVISION,
        destination: MOCK_NEW_LANDING_PATH,
      },
    ]);
  });

  it('removes a redirect whose source is now the live page', async () => {
    readLandingPlacement.mockResolvedValue(
      mockLandingPlacement({
        publishedChain: [MOCK_PUBLISHED_LANDING],
        redirects: [
          existingRedirect(MOCK_OTHER_REDIRECT_SOURCE, MOCK_NEW_LANDING_PATH),
        ],
      }),
    );

    const planned = await plan();

    expect(planned?.remove).toEqual([
      {
        id: MOCK_EXISTING_REDIRECT_ID,
        revision: MOCK_EXISTING_REDIRECT_REVISION,
      },
    ]);
  });

  it('removes, not updates, a redirect one moved page retargets and another makes live', async () => {
    readLandingPlacement
      .mockResolvedValueOnce(
        mockLandingPlacement({
          publishedChain: [MOCK_PUBLISHED_LANDING],
          redirects: [
            existingRedirect(MOCK_OLD_LANDING_PATH, MOCK_OTHER_REDIRECT_SOURCE),
          ],
        }),
      )
      .mockResolvedValueOnce(
        mockLandingPlacement({
          publishedChain: [MOCK_PARENT_LANDING],
          redirects: [
            existingRedirect(MOCK_OLD_LANDING_PATH, MOCK_NEW_LANDING_PATH),
          ],
        }),
      );

    const planned = await planLandingRedirectWrites(MOCK_TENANT_ID, [
      MOCK_MOVED_LANDING,
      MOCK_MOVED_LANDING,
    ]);

    expect(planned?.update).toEqual([]);
    expect(planned?.remove).toEqual([
      {
        id: MOCK_EXISTING_REDIRECT_ID,
        revision: MOCK_EXISTING_REDIRECT_REVISION,
      },
    ]);
  });

  it('plans nothing when the address did not change', async () => {
    await expect(plan(MOCK_PUBLISHED_LANDING)).resolves.toBeUndefined();
  });

  it('plans nothing for a page with no published copy', async () => {
    readLandingPlacement.mockResolvedValue(mockLandingPlacement());

    await expect(plan()).resolves.toBeUndefined();
  });

  it('plans nothing while the new parent is unpublished', async () => {
    await expect(
      plan(mockChildOfParentLanding(MOCK_NEW_LANDING_SLUG)),
    ).resolves.toBeUndefined();
  });

  it('reads no placement for a document that is not a landing page', async () => {
    await expect(
      planLandingRedirectWrites(MOCK_TENANT_ID, [mockCtaModuleDocument()]),
    ).resolves.toBeUndefined();
    expect(readLandingPlacement).not.toHaveBeenCalled();
  });
});
