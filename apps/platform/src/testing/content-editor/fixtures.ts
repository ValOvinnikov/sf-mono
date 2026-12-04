import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TRevertContent } from '@platform/server/content/revert-content-result';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  LINK_TYPE,
  LOCALE_ISO_CODES,
  PERSON_TYPE,
  POST_PAGE_TYPE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import { SLUG_FIELD } from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents/content-document-copy';
import { entries } from 'remeda';

const contentEditorFaker = createMockFaker(8412);

export const MOCK_CONTENT_DOCUMENT_ID = contentEditorFaker.string.uuid();
export const MOCK_LINK_TITLE = contentEditorFaker.lorem.words(2);
export const MOCK_SCHEDULED_AT = new Date('2026-12-04T09:00:00.000Z');
export const MOCK_BEFORE_SCHEDULED_AT = new Date('2026-12-03T12:00:00.000Z');
export const MOCK_TOPIC_ID = contentEditorFaker.string.uuid();
export const MOCK_TOPIC_TITLE = contentEditorFaker.lorem.words(2);
export const MOCK_LINK_LABEL = contentEditorFaker.lorem.words(3);
export const MOCK_LINK_URL = contentEditorFaker.internet.url();
export const MOCK_PERSON_NAME = contentEditorFaker.person.fullName();
export const MOCK_LINK_TYPE_NAME = 'link';
export const MOCK_LINK_LABEL_FIELD = 'label';
export const MOCK_ARCHIVED_NOTICE_ID = contentEditorFaker.string.alpha(8);
export const MOCK_SOCIAL_LINKS = 'socialLinks';
export const MOCK_SOCIAL_LINKS_PATH = [MOCK_SOCIAL_LINKS];
export const MOCK_MEMBER_KEY = contentEditorFaker.string.alphanumeric(12);
export const MOCK_OTHER_MEMBER_KEY = contentEditorFaker.string.alphanumeric(12);
export const MOCK_CONTENT_REVISION = contentEditorFaker.number.int({
  min: 1,
  max: 99,
});
export const MOCK_NEXT_CONTENT_REVISION = MOCK_CONTENT_REVISION + 1;
export const MOCK_STORED_AT = contentEditorFaker.date.past();

const savedAtNextRevision = async ({ revision }: { revision: number }) => ({
  outcome: ACTION_OUTCOME.SUCCESS,
  revision: revision + 1,
});

export const mockSaveContentDraft = () =>
  vi.fn<TSaveContentDraft>(savedAtNextRevision);

export const mockPublishContent = () =>
  vi.fn<TPublishContent>(savedAtNextRevision);

export const mockRevertContent = () =>
  vi.fn<TRevertContent>(savedAtNextRevision);

export const MOCK_CONTENT_MODEL_CONTEXT: TContentModelContext = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  liveLanguages: [LOCALE_ISO_CODES.EN],
  entitledModulePacks: [],
  enabledCapabilities: [],
  canLinkPlatformPlans: false,
};

export const MOCK_LOCALIZED_STRING_TYPE = 'internationalizedArrayStringValue';

export const mockLocalizedValue = (
  valuesByLanguage: Partial<Record<TLocaleIsoCode, unknown>>,
) =>
  entries(valuesByLanguage).map(([language, value]) => ({
    _key: language,
    _type: MOCK_LOCALIZED_STRING_TYPE,
    language,
    value,
  }));

export const mockLocalizedString = (value: string) =>
  mockLocalizedValue({ [LOCALE_ISO_CODES.EN]: value });

export const mockLinkDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: MOCK_LINK_TYPE_NAME,
  title: MOCK_LINK_TITLE,
  [MOCK_LINK_LABEL_FIELD]: mockLocalizedString(MOCK_LINK_LABEL),
  linkType: LINK_TYPE.INTERNAL,
  ...overrides,
});

export const mockSiteDetailsDocument = (): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: 'settings_site',
});

export const mockFeatureDocument = (): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: 'block_feature',
  title: MOCK_LINK_TITLE,
});

export const MOCK_POST_TITLE = 'Pricing, Explained!';
export const MOCK_POST_SLUG = 'pricing-explained';
export const MOCK_POST_PREFIX = `${MOCK_TENANT_DOMAIN}/blog/`;

export const MOCK_POST_ADDRESS = { _type: SLUG_FIELD, current: MOCK_POST_SLUG };

export const mockPostDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: POST_PAGE_TYPE,
  language: LOCALE_ISO_CODES.EN,
  title: MOCK_POST_TITLE,
  ...overrides,
});

export const mockPersonDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: PERSON_TYPE,
  name: MOCK_PERSON_NAME,
  ...overrides,
});

export const mockStoredContentDocument = (
  overrides: Partial<TContentDocumentEntry> = {},
): TContentDocumentEntry => ({
  document: mockLinkDocument(),
  revision: MOCK_CONTENT_REVISION,
  createdAt: MOCK_STORED_AT,
  updatedAt: MOCK_STORED_AT,
  ...overrides,
});
