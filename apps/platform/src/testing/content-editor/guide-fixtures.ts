import type { TGuidePage } from '@platform/server/content-editor/load-guide-page';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentDocumentTranslation } from '@shinefold/db/queries/content-documents/list-content-document-translations';

import { mockContentEditorDocument } from './editor-view-fixtures';
import { mockPageId } from './page-tree-fixtures';

export const mockGuidePage = (
  document?: TContentDocument,
  defaultLanguagePage?: TContentDocument,
): TGuidePage => ({
  loaded: mockContentEditorDocument(document && { document }),
  defaultLanguagePage,
});

export const mockContentDocumentTranslation = (
  overrides: Partial<TContentDocumentTranslation> = {},
): TContentDocumentTranslation => ({
  id: mockPageId(),
  language: undefined,
  hasDraft: true,
  hasPublished: false,
  isInTrash: false,
  ...overrides,
});
