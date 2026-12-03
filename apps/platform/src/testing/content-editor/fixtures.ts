import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  LINK_TYPE,
  LOCALE_ISO_CODES,
  PERSON_TYPE,
  POST_PAGE_TYPE,
  SOCIAL_PLATFORMS,
} from '@shinefold/config/constants';
import type {
  TContentModelContext,
  TContentValue,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentListRowWithValues } from '@shinefold/db/queries/content-documents/list-content-document-rows/list-content-document-rows';

const contentEditorFaker = createMockFaker(8412);

export const MOCK_CONTENT_DOCUMENT_ID = contentEditorFaker.string.uuid();
export const MOCK_LINK_TITLE = contentEditorFaker.lorem.words(2);
export const MOCK_UNTITLED_LINK_TITLE = 'Untitled Link';
export const MOCK_SCHEDULED_AT = new Date('2026-12-04T09:00:00.000Z');
export const MOCK_BEFORE_SCHEDULED_AT = new Date('2026-12-03T12:00:00.000Z');
export const MOCK_TOPIC_ID = contentEditorFaker.string.uuid();
export const MOCK_TOPIC_TITLE = contentEditorFaker.lorem.words(2);
export const MOCK_LINK_LABEL = contentEditorFaker.lorem.words(3);
export const MOCK_LINK_URL = contentEditorFaker.internet.url();
export const MOCK_PERSON_NAME = contentEditorFaker.person.fullName();
export const MOCK_LINK_TYPE_NAME = 'link';
export const MOCK_ARCHIVED_NOTICE_ID = contentEditorFaker.string.alpha(8);
export const MOCK_SOCIAL_LINKS = 'socialLinks';
export const MOCK_SOCIAL_LINKS_PATH = [MOCK_SOCIAL_LINKS];
export const MOCK_MEMBER_KEY = contentEditorFaker.string.alphanumeric(12);
export const MOCK_OTHER_MEMBER_KEY = contentEditorFaker.string.alphanumeric(12);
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
  _type: MOCK_LINK_TYPE_NAME,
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

export const mockPersonDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: PERSON_TYPE,
  name: MOCK_PERSON_NAME,
  ...overrides,
});

export const mockSocialProfile = (
  overrides: Partial<TContentValue> = {},
): TContentValue => ({
  _key: contentEditorFaker.string.alphanumeric(12),
  _type: 'socialProfile',
  link: { _type: 'reference', _ref: contentEditorFaker.string.uuid() },
  platform: SOCIAL_PLATFORMS.GITHUB,
  ...overrides,
});

export const mockContentListRow = (
  overrides: Partial<TContentListRowWithValues> = {},
): TContentListRowWithValues => ({
  id: MOCK_CONTENT_DOCUMENT_ID,
  type: MOCK_LINK_TYPE_NAME,
  language: undefined,
  title: MOCK_LINK_TITLE,
  hasDraft: true,
  hasPublished: false,
  updatedAt: contentEditorFaker.date.past(),
  createdAt: contentEditorFaker.date.past(),
  updatedByName: undefined,
  translationGroupId: undefined,
  values: undefined,
  missingLanguages: undefined,
  ...overrides,
});
