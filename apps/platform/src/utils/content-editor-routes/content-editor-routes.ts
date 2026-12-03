import {
  CONTENT_SECTION,
  CONTENT_SEGMENT,
  type TContentSection,
} from '@platform/constants/content-editor';
import {
  mediaListHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';

const dashboardContent = (section: TContentSection) =>
  `/dashboard/${CONTENT_SEGMENT}/${section}`;

const tenantContent = (tenantId: string, section: TContentSection) =>
  `/tenants/${tenantId}/${CONTENT_SEGMENT}/${section}`;

export const contentDocumentHref = (listPath: string, documentId: string) =>
  `${listPath}/${encodeURIComponent(documentId)}`;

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
  dashboardMedia: (query?: Partial<TMediaListQuery>) =>
    mediaListHref(dashboardContent(CONTENT_SECTION.MEDIA), query),
  tenantMedia: (tenantId: string, query?: Partial<TMediaListQuery>) =>
    mediaListHref(tenantContent(tenantId, CONTENT_SECTION.MEDIA), query),
};
