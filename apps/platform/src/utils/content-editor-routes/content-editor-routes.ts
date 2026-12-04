import {
  CONTENT_SECTION,
  CONTENT_SEGMENT,
  type TContentSection,
} from '@platform/constants/content-editor';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { GUIDE_SEARCH_PARAM, GUIDE_SEGMENT } from '@platform/constants/guide';

const dashboardContent = (section: TContentSection) =>
  `/dashboard/${CONTENT_SEGMENT}/${section}`;

const tenantContent = (tenantId: string, section: TContentSection) =>
  `/tenants/${tenantId}/${CONTENT_SEGMENT}/${section}`;

export const contentDocumentHref = (listPath: string, documentId: string) =>
  `${listPath}/${encodeURIComponent(documentId)}`;

export const guideHref = (
  pagesPath: string,
  guideId: string,
  pageId?: string,
) => {
  const href = contentDocumentHref(`${pagesPath}/${GUIDE_SEGMENT}`, guideId);

  return pageId
    ? `${href}?${new URLSearchParams({ [GUIDE_SEARCH_PARAM.PAGE]: pageId })}`
    : href;
};

export type TContentSectionPath = (section: TContentSection) => string;

export const contentEditorHref = (
  sectionPath: TContentSectionPath,
  section: TEditableContentSection,
  documentId: string,
) =>
  section === CONTENT_SECTION.SITE_DETAILS
    ? sectionPath(section)
    : contentDocumentHref(sectionPath(section), documentId);

export const contentEditorRoutes = {
  dashboardContent,
  dashboardContentDocument: (section: TContentSection, documentId: string) =>
    contentDocumentHref(dashboardContent(section), documentId),
  tenantContent,
  tenantContentDocument: (
    tenantId: string,
    section: TContentSection,
    documentId: string,
  ) => contentDocumentHref(tenantContent(tenantId, section), documentId),
  dashboardMedia: () => dashboardContent(CONTENT_SECTION.MEDIA),
  tenantMedia: (tenantId: string) =>
    tenantContent(tenantId, CONTENT_SECTION.MEDIA),
};
