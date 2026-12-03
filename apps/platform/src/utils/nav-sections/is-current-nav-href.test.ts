import { faker } from '@faker-js/faker';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';

import { isCurrentNavHref } from './is-current-nav-href';

const MOCK_STUDIO_TOOL_PATH = `/${faker.lorem.slug()}/${faker.lorem.slug()}`;

describe(isCurrentNavHref, () => {
  it('matches the row whose href is the pathname', () => {
    expect(
      isCurrentNavHref(adminRoutes.findings(), adminRoutes.findings()),
    ).toBe(true);
  });

  it('does not match a row whose href is another page', () => {
    expect(
      isCurrentNavHref(adminRoutes.tenants(), adminRoutes.findings()),
    ).toBe(false);
  });

  it('matches the Tenants row on the add-tenant route', () => {
    expect(
      isCurrentNavHref(adminRoutes.tenants(), adminRoutes.newTenant()),
    ).toBe(true);
  });

  it('matches no other row on the add-tenant route', () => {
    expect(
      isCurrentNavHref(adminRoutes.findings(), adminRoutes.newTenant()),
    ).toBe(false);
  });

  it('does not match Tenants on a page below it other than add-tenant', () => {
    expect(
      isCurrentNavHref(
        adminRoutes.tenants(),
        adminRoutes.tenantOverview(MOCK_TENANT_ID),
      ),
    ).toBe(false);
  });

  it.each([
    ['owner', adminRoutes.dashboardStudio()],
    ['operator', adminRoutes.tenantStudio(MOCK_TENANT_ID)],
  ])('matches the %s Studio row at an inner Studio path', (_, studioHref) => {
    expect(
      isCurrentNavHref(studioHref, `${studioHref}${MOCK_STUDIO_TOOL_PATH}`),
    ).toBe(true);
  });

  it('matches no other row at an inner Studio path', () => {
    const pathname = `${adminRoutes.tenantStudio(MOCK_TENANT_ID)}${MOCK_STUDIO_TOOL_PATH}`;

    expect(
      isCurrentNavHref(adminRoutes.tenantOverview(MOCK_TENANT_ID), pathname),
    ).toBe(false);
    expect(isCurrentNavHref(adminRoutes.look(MOCK_TENANT_ID), pathname)).toBe(
      false,
    );
  });

  it('does not match a non-Studio row at a path below it', () => {
    expect(
      isCurrentNavHref(
        adminRoutes.dashboardLook(),
        `${adminRoutes.dashboardLook()}${MOCK_STUDIO_TOOL_PATH}`,
      ),
    ).toBe(false);
  });

  it.each([
    [
      'owner',
      adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
      adminRoutes.dashboardContent(CONTENT_SECTION.TOPICS),
    ],
    [
      'operator',
      adminRoutes.tenantContent(MOCK_TENANT_ID, CONTENT_SECTION.MORE),
      adminRoutes.tenantContent(MOCK_TENANT_ID, CONTENT_SECTION.TRASH),
    ],
  ])(
    'matches the %s More row on another content page',
    (_, moreHref, pathname) => {
      expect(isCurrentNavHref(moreHref, pathname)).toBe(true);
    },
  );

  it.each([
    [
      'owner',
      adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
      adminRoutes.dashboardMedia(),
    ],
    [
      'operator',
      adminRoutes.tenantContent(MOCK_TENANT_ID, CONTENT_SECTION.MORE),
      adminRoutes.tenantMedia(MOCK_TENANT_ID),
    ],
  ])(
    'leaves the %s More row unmatched on the Media page',
    (_, moreHref, pathname) => {
      expect(isCurrentNavHref(moreHref, pathname)).toBe(false);
    },
  );

  it('does not match More outside the content pages', () => {
    expect(
      isCurrentNavHref(
        adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
        adminRoutes.dashboardLook(),
      ),
    ).toBe(false);
  });

  it.each([
    ['the list', adminRoutes.dashboardContent(CONTENT_SECTION.POSTS)],
    [
      'an editor',
      `${adminRoutes.dashboardContent(CONTENT_SECTION.POSTS)}/${MOCK_TENANT_ID}`,
    ],
  ])('matches Posts, not More, on %s under Posts', (_, pathname) => {
    expect(
      isCurrentNavHref(
        adminRoutes.dashboardContent(CONTENT_SECTION.POSTS),
        pathname,
      ),
    ).toBe(true);
    expect(
      isCurrentNavHref(
        adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
        pathname,
      ),
    ).toBe(false);
  });

  it.each([
    ['owner', adminRoutes.dashboardContent(CONTENT_SECTION.PAGES)],
    [
      'operator',
      adminRoutes.tenantContent(MOCK_TENANT_ID, CONTENT_SECTION.PAGES),
    ],
  ])(
    'matches the %s Pages row, not More, on Pages and a page inside it',
    (_, pagesHref) => {
      const moreHref = pagesHref.replace(
        CONTENT_SECTION.PAGES,
        CONTENT_SECTION.MORE,
      );
      const pagePath = `${pagesHref}/${faker.string.uuid()}`;

      expect(isCurrentNavHref(pagesHref, pagesHref)).toBe(true);
      expect(isCurrentNavHref(pagesHref, pagePath)).toBe(true);
      expect(isCurrentNavHref(moreHref, pagesHref)).toBe(false);
      expect(isCurrentNavHref(moreHref, pagePath)).toBe(false);
    },
  );

  it('does not match Pages on another content page', () => {
    expect(
      isCurrentNavHref(
        adminRoutes.dashboardContent(CONTENT_SECTION.PAGES),
        adminRoutes.dashboardContent(CONTENT_SECTION.TOPICS),
      ),
    ).toBe(false);
  });
});
