import {
  CONTENT_SEGMENT,
  type TContentSection,
} from '@platform/constants/content-editor';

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
};
