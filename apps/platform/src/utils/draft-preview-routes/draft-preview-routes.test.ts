import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockContentListQuery } from '@platform/testing/content-editor/list-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { guideHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { contentListHref } from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';

import { isFramingRoute, needsNewDocument } from './draft-preview-routes';

describe(isFramingRoute.name, () => {
  it.each([
    adminRoutes.draftPreview(
      adminRoutes.dashboardDraftPreviews(),
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    adminRoutes.draftPreview(
      adminRoutes.tenantDraftPreviews(MOCK_TENANT_ID),
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    adminRoutes.dashboardContentDocument(
      CONTENT_SECTION.PAGES,
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    adminRoutes.tenantContentDocument(
      MOCK_TENANT_ID,
      CONTENT_SECTION.PAGES,
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    adminRoutes.dashboardContentDocument(
      CONTENT_SECTION.MODULES,
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    adminRoutes.tenantContentDocument(
      MOCK_TENANT_ID,
      CONTENT_SECTION.MODULES,
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    guideHref(
      adminRoutes.dashboardContent(CONTENT_SECTION.PAGES),
      MOCK_CONTENT_DOCUMENT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    guideHref(
      adminRoutes.tenantContent(MOCK_TENANT_ID, CONTENT_SECTION.PAGES),
      MOCK_CONTENT_DOCUMENT_ID,
    ),
    contentListHref(
      adminRoutes.dashboardContentDocument(
        CONTENT_SECTION.PAGES,
        MOCK_CONTENT_DOCUMENT_ID,
      ),
      mockContentListQuery({ status: CONTENT_LIST_STATUS.DRAFT }),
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
    adminRoutes.dashboardContent(CONTENT_SECTION.MODULES),
    adminRoutes.dashboardLook(),
  ])('keeps the site-wide framing policy on %s', (path) => {
    expect(isFramingRoute(path)).toBe(false);
  });
});

describe(needsNewDocument.name, () => {
  const pageEditor = adminRoutes.dashboardContentDocument(
    CONTENT_SECTION.PAGES,
    MOCK_CONTENT_DOCUMENT_ID,
  );
  const templateEditor = adminRoutes.dashboardContentDocument(
    CONTENT_SECTION.TEMPLATES,
    MOCK_CONTENT_DOCUMENT_ID,
  );
  const pagesList = adminRoutes.dashboardContent(CONTENT_SECTION.PAGES);

  it('loads a new document to enter a screen that frames the site', () => {
    expect(needsNewDocument(pagesList, pageEditor)).toBe(true);
  });

  it('moves in place between two screens that frame the site', () => {
    expect(needsNewDocument(pageEditor, templateEditor)).toBe(false);
  });

  it('moves in place to a screen that keeps the site-wide policy', () => {
    expect(needsNewDocument(pageEditor, pagesList)).toBe(false);
  });
});
