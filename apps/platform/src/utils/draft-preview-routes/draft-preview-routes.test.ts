import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { adminRoutes } from '@platform/utils/routes/routes';

import { DRAFT_PREVIEW_ROUTE_SOURCES } from './draft-preview-routes';

const isFramingRoute = (path: string) =>
  DRAFT_PREVIEW_ROUTE_SOURCES.some((source) =>
    new RegExp(`^${source.replaceAll(/:\w+/g, '[^/]+')}$`).test(path),
  );

describe('DRAFT_PREVIEW_ROUTE_SOURCES', () => {
  it.each([
    adminRoutes.dashboardDraftPreview(MOCK_CONTENT_DOCUMENT_ID),
    adminRoutes.tenantDraftPreview(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID),
    adminRoutes.dashboardContentDocument(
      CONTENT_SECTION.PAGES,
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    adminRoutes.tenantContentDocument(
      MOCK_TENANT_ID,
      CONTENT_SECTION.PAGES,
      MOCK_CONTENT_DOCUMENT_ID,
    ),
  ])('lets %s frame the site', (path) => {
    expect(isFramingRoute(path)).toBe(true);
  });

  it.each([
    adminRoutes.dashboardContentDocument(
      CONTENT_SECTION.POSTS,
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    adminRoutes.dashboardContent(CONTENT_SECTION.PAGES),
    adminRoutes.dashboardLook(),
  ])('keeps the site-wide framing policy on %s', (path) => {
    expect(isFramingRoute(path)).toBe(false);
  });
});
