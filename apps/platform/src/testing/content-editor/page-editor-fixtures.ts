import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

const pageEditorFaker = createMockFaker(8480);

export const MOCK_CTA_MODULE_TYPE = 'module_cta';
export const MOCK_FAQ_MODULE_TYPE = 'module_faq';
export const MOCK_PRICING_MODULE_TYPE = 'module_pricing';
export const MOCK_HERO_MODULE_TYPE = 'module_heroStatement';
export const MOCK_LANDING_TEMPLATE_TYPE = 'template_landing';
export const MOCK_PARENT_PAGE_ADDRESS = '/about';
const MOCK_PAGE_TITLE = pageEditorFaker.lorem.words(2);
export const MOCK_MODULE_ID = mockPageId();
export const MOCK_MODULE_TITLE = pageEditorFaker.lorem.words(2);

export const mockModuleMember = (
  type: string,
  id: string = mockPageId(),
): TContentValue => ({
  _key: pageEditorFaker.string.alphanumeric(12),
  _type: type,
  _ref: id,
});

export const mockReference = (id: string): TContentValue => ({
  _type: 'reference',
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
  title: MOCK_MODULE_TITLE,
  ...overrides,
});
