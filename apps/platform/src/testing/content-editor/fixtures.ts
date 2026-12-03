import type { TContentReferences } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  LINK_TYPE,
  LOCALE_ISO_CODES,
  PERSON_TYPE,
  POST_PAGE_TYPE,
} from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentListRowWithValues } from '@shinefold/db/queries/content-documents/list-content-document-rows/list-content-document-rows';

const contentEditorFaker = createMockFaker(8412);

export const MOCK_CONTENT_DOCUMENT_ID = contentEditorFaker.string.uuid();
export const MOCK_LINK_TITLE = contentEditorFaker.lorem.words(2);
export const MOCK_LINK_LABEL = contentEditorFaker.lorem.words(3);
export const MOCK_LINK_URL = contentEditorFaker.internet.url();
export const MOCK_PERSON_NAME = contentEditorFaker.person.fullName();
export const LINK_TYPE_NAME = 'link';
export const MOCK_ARCHIVED_NOTICE_ID = contentEditorFaker.string.alpha(8);
export const MOCK_CONTENT_REVISION = contentEditorFaker.number.int({
  min: 1,
  max: 99,
});

export const mockSaveContentDraft = () =>
  vi.fn<TSaveContentDraft>(async ({ revision }) => ({
    outcome: ACTION_OUTCOME.SUCCESS,
    revision: revision + 1,
  }));

export const MOCK_CONTENT_MODEL_CONTEXT: TContentModelContext = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  liveLanguages: [LOCALE_ISO_CODES.EN],
  entitledModulePacks: [],
  enabledCapabilities: [],
  canLinkPlatformPlans: false,
};

export const mockContentReferences = (
  documents: TContentReferences['documents'] = {},
): TContentReferences => ({ tenantId: MOCK_TENANT_ID, documents });

export const mockLocalizedString = (value: string) => [
  {
    _key: LOCALE_ISO_CODES.EN,
    _type: 'internationalizedArrayStringValue',
    language: LOCALE_ISO_CODES.EN,
    value,
  },
];

export const mockLinkDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: LINK_TYPE_NAME,
  title: MOCK_LINK_TITLE,
  label: mockLocalizedString(MOCK_LINK_LABEL),
  linkType: LINK_TYPE.INTERNAL,
  ...overrides,
});

export const mockFeatureDocument = (): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: 'block_feature',
  title: MOCK_LINK_TITLE,
});

export const MOCK_POST_TITLE = 'Pricing, Explained!';
export const MOCK_POST_SLUG = 'pricing-explained';
export const MOCK_POST_PREFIX = `${MOCK_TENANT_DOMAIN}/blog/`;

export const mockPostDocument = (): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: POST_PAGE_TYPE,
  language: LOCALE_ISO_CODES.EN,
  title: MOCK_POST_TITLE,
});

export const mockPersonDocument = (): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: PERSON_TYPE,
  name: MOCK_PERSON_NAME,
});

export const mockContentListRow = (
  overrides: Partial<TContentListRowWithValues> = {},
): TContentListRowWithValues => ({
  id: MOCK_CONTENT_DOCUMENT_ID,
  type: LINK_TYPE_NAME,
  language: undefined,
  title: MOCK_LINK_TITLE,
  hasDraft: true,
  hasPublished: false,
  updatedAt: contentEditorFaker.date.past(),
  translationGroupId: undefined,
  values: undefined,
  missingLanguages: undefined,
  ...overrides,
});

export const mockReferenceCandidate = (
  overrides: Partial<TReferenceCandidate> = {},
): TReferenceCandidate => ({
  id: contentEditorFaker.string.uuid(),
  type: 'page_landing',
  title: contentEditorFaker.lorem.words(2),
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
  ...overrides,
});
