import {
  CONTENT_EDITOR_SEARCH_PARAM,
  CONTENT_SECTION,
  CONTENT_SEGMENT,
  type TContentSection,
} from '@platform/constants/content-editor';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { hasLength } from '@shinefold/utils/primitives';

const dashboardContent = (section: TContentSection) =>
  `/dashboard/${CONTENT_SEGMENT}/${section}`;

const tenantContent = (tenantId: string, section: TContentSection) =>
  `/tenants/${tenantId}/${CONTENT_SEGMENT}/${section}`;

export const contentDocumentHref = (listPath: string, documentId: string) =>
  `${listPath}/${encodeURIComponent(documentId)}`;

export type TContentSectionPath = (section: TContentSection) => string;

export const contentEditorHref = (
  sectionPath: TContentSectionPath,
  section: TEditableContentSection,
  documentId: string,
) =>
  section === CONTENT_SECTION.SITE_DETAILS
    ? sectionPath(section)
    : contentDocumentHref(sectionPath(section), documentId);

export const contentFieldHref = (editorHref: string, fieldPathKey: string) =>
  hasLength(fieldPathKey)
    ? `${editorHref}?${new URLSearchParams({ [CONTENT_EDITOR_SEARCH_PARAM.FIELD]: fieldPathKey })}`
    : editorHref;

export const contentSectionPathOf = (pathname: string): TContentSectionPath => {
  const [root] = pathname.split(`/${CONTENT_SEGMENT}/`);

  return (section) => `${root}/${CONTENT_SEGMENT}/${section}`;
};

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
