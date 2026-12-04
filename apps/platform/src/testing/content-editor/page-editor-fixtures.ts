import type { TInPlaceDocumentActions } from '@platform/components/features/content-editor/fields/in-place-document';
import type { TModulePickerActions } from '@platform/components/features/content-editor/module-picker';
import {
  CONTENT_DOCUMENT_STATUS,
  SANITY_BUILT_IN_TYPE,
} from '@platform/constants/content-editor';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import type { TCreateModule } from '@platform/server/content/create-module-action';
import type {
  TLibraryModule,
  TListLibraryModules,
} from '@platform/server/content/list-library-modules-action';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';

import {
  mockContentEditorDocument,
  mockLoadContentDraft,
} from './editor-view-fixtures';

const pageEditorFaker = createMockFaker(8480);

export const MOCK_CTA_MODULE_TYPE = 'module_cta' as const;
export const MOCK_FAQ_MODULE_TYPE = 'module_faq' as const;
export const MOCK_PRICING_MODULE_TYPE = 'module_pricing';
export const MOCK_HERO_MODULE_TYPE = 'module_heroStatement';
export const MOCK_LANDING_TEMPLATE_TYPE = 'template_landing';
export const MOCK_PARENT_PAGE_ADDRESS = '/about';
export const MOCK_PAGE_TITLE = pageEditorFaker.lorem.words(2);
export const MOCK_MODULE_ID = mockPageId();

export const mockModuleMember = (
  type: string,
  id: string = mockPageId(),
): TContentValue => ({
  _key: pageEditorFaker.string.alphanumeric(12),
  _type: type,
  _ref: id,
});

export const mockReference = (id: string): TContentValue => ({
  _type: SANITY_BUILT_IN_TYPE.REFERENCE,
  _ref: id,
});

export const mockLandingPageDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: ADDED_PAGE_TYPE,
  language: LOCALE_ISO_CODES.EN,
  title: MOCK_PAGE_TITLE,
  modules: [],
  ...overrides,
});

export const mockCtaModuleDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_MODULE_ID,
  _type: MOCK_CTA_MODULE_TYPE,
  title: pageEditorFaker.lorem.words(2),
  ...overrides,
});

export const mockInPlaceActions = (
  document: TContentDocument = mockCtaModuleDocument(),
) => {
  const saveModule = mockSaveContentDraft();

  return {
    loadDocument: mockLoadContentDraft(mockContentEditorDocument({ document })),
    saveDraft: vi.fn<TInPlaceDocumentActions['saveDraft']>(
      (_documentId, input) => saveModule(input),
    ),
  };
};

export const MOCK_NEW_MODULE_ID = mockPageId();

export const mockLibraryModule = (
  overrides: Partial<TLibraryModule> = {},
): TLibraryModule => ({
  id: mockPageId(),
  type: MOCK_FAQ_MODULE_TYPE,
  title: pageEditorFaker.lorem.words(2),
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
  address: undefined,
  languages: [LOCALE_ISO_CODES.EN],
  missingLanguages: [],
  useCount: 0,
  ...overrides,
});

export const mockModulePickerActions = (
  modules: TLibraryModule[] = [],
): TModulePickerActions => ({
  createModule: vi.fn<TCreateModule>(async () => ({
    outcome: ACTION_OUTCOME.SUCCESS,
    id: MOCK_NEW_MODULE_ID,
  })),
  listLibraryModules: vi.fn<TListLibraryModules>(async () => ({
    isLoaded: true,
    modules,
  })),
});
