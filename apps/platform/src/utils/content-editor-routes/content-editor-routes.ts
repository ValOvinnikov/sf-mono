import {
  CONTENT_SECTION,
  CONTENT_SEGMENT,
  type TContentSection,
} from '@platform/constants/content-editor';
import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { GUIDE_SEARCH_PARAM, GUIDE_SEGMENT } from '@platform/constants/guide';
import {
  contentSectionOfType,
  isSingletonContentSection,
} from '@platform/utils/content-editor-section/content-editor-section';
import { withHrefSearchParam } from '@platform/utils/href-search-param/href-search-param';
import { pagedPath } from '@platform/utils/pagination/pagination';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';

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
    ? withHrefSearchParam(href, GUIDE_SEARCH_PARAM.PAGE, pageId)
    : href;
};

export type TContentSectionPath = (section: TContentSection) => string;

export const contentEditorHref = (
  sectionPath: TContentSectionPath,
  section: TEditableContentSection,
  documentId: string,
) =>
  isSingletonContentSection(section)
    ? sectionPath(section)
    : contentDocumentHref(sectionPath(section), documentId);

export const documentEditorHref = (
  sectionPath: TContentSectionPath,
  { id, type }: { id: string; type: string },
): TMaybeUndefined<string> => {
  const section = contentSectionOfType(type);

  return section && contentEditorHref(sectionPath, section, id);
};

export const contentFieldHref = (editorHref: string, fieldPathKey: string) =>
  hasLength(fieldPathKey)
    ? withHrefSearchParam(
        editorHref,
        CONTENT_EDITOR_SEARCH_PARAM.FIELD,
        fieldPathKey,
      )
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
  dashboardContentTrash: (page = 1) =>
    pagedPath(dashboardContent(CONTENT_SECTION.TRASH), page),
  tenantContentTrash: (tenantId: string, page = 1) =>
    pagedPath(tenantContent(tenantId, CONTENT_SECTION.TRASH), page),
};
