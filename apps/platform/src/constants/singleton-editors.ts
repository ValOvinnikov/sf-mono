import {
  CONTENT_SECTION,
  FOOTER_DOCUMENT_ID,
  HOME_PREVIEW_DOCUMENT_ID,
  NAVIGATION_DOCUMENT_ID,
  SITE_DETAILS_DOCUMENT_ID,
  type TContentSection,
} from '@platform/constants/content-editor';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';

type TSingletonEditor = {
  documentId: string;
  listSection: TContentSection;
  previewDocumentId: string;
};

export const SINGLETON_EDITORS = {
  [CONTENT_SECTION.SITE_DETAILS]: {
    documentId: SITE_DETAILS_DOCUMENT_ID,
    listSection: CONTENT_SECTION.MORE,
    previewDocumentId: SITE_DETAILS_DOCUMENT_ID,
  },
  [CONTENT_SECTION.NAVIGATION]: {
    documentId: NAVIGATION_DOCUMENT_ID,
    listSection: CONTENT_SECTION.NAVIGATION,
    previewDocumentId: HOME_PREVIEW_DOCUMENT_ID,
  },
  [CONTENT_SECTION.FOOTER]: {
    documentId: FOOTER_DOCUMENT_ID,
    listSection: CONTENT_SECTION.MORE,
    previewDocumentId: HOME_PREVIEW_DOCUMENT_ID,
  },
} as const satisfies Partial<Record<TEditableContentSection, TSingletonEditor>>;

export type TSingletonContentSection = keyof typeof SINGLETON_EDITORS;
