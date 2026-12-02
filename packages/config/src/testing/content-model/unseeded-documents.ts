import { faker } from '@faker-js/faker';
import {
  localizedString,
  localizedText,
  moduleSlot,
  pageHeadingBlock,
  reference,
  seo,
  slug,
} from '@shinefold/config/starter-content/starter-fields';
import { paragraphs } from '@shinefold/config/starter-content/starter-portable-text';
import { MOCK_PUBLISHED_AT } from '@shinefold/config/testing/starter-published-at';

import {
  LEGAL_PAGE_KIND,
  LOCALE_ISO_CODES,
  REDIRECT_STATUS,
  type TLegalPageKind,
} from '@shinefold/config/constants';

import { mockContentKey } from './content-value';

const { EN } = LOCALE_ISO_CODES;

const mockSitePath = () => `/${faker.lorem.slug()}`;

export const mockUnseededLibraryDocuments = () => [
  {
    _id: faker.string.uuid(),
    _type: 'blog_tag',
    title: localizedString(EN, faker.lorem.word()),
    description: localizedText(EN, faker.lorem.sentence()),
  },
  {
    _id: faker.string.uuid(),
    _type: 'redirect',
    language: EN,
    source: mockSitePath(),
    destination: `${mockSitePath()}${mockSitePath()}`,
    isPrefix: false,
    status: REDIRECT_STATUS.PERMANENT,
  },
  {
    _id: faker.string.uuid(),
    _type: 'migrationState',
    applied: [
      {
        _key: mockContentKey(),
        _type: 'appliedMigration',
        id: faker.lorem.slug(),
        runAt: MOCK_PUBLISHED_AT,
        sha: faker.git.commitSha(),
      },
    ],
  },
];

const TAG_TEMPLATE_ID = 'template-tag';

const mockPageFields = () => ({
  _id: faker.string.uuid(),
  language: EN,
  title: faker.lorem.words(2),
  headingBlock: pageHeadingBlock(faker.lorem.words(3), faker.lorem.sentence()),
  seo: seo(faker.lorem.words(5), faker.lorem.sentence()),
});

const mockSectionDocument = (_type: string, kind: TLegalPageKind) => ({
  ...mockPageFields(),
  _type,
  slug: slug(faker.lorem.slug()),
  kind,
  content: paragraphs([faker.lorem.paragraph()]),
});

export const mockUnseededPageDocuments = () => [
  mockSectionDocument('page_legalDocument', LEGAL_PAGE_KIND.TERMS),
  mockSectionDocument('page_privacyDocument', LEGAL_PAGE_KIND.PRIVACY_POLICY),
  { _id: TAG_TEMPLATE_ID, _type: 'template_tag', title: faker.lorem.words(2) },
  {
    ...mockPageFields(),
    _type: 'page_tag',
    slug: slug(faker.lorem.slug()),
    tag: reference(faker.string.uuid()),
    template: reference(TAG_TEMPLATE_ID),
    modules: [moduleSlot(faker.string.uuid(), 'module_faq')],
  },
  {
    _id: faker.string.uuid(),
    _type: 'template_post',
    title: faker.lorem.words(2),
    hero: reference(faker.string.uuid()),
    modules: [
      moduleSlot(faker.string.uuid(), 'module_postRelated'),
      moduleSlot(faker.string.uuid(), 'module_newsletter'),
    ],
  },
];
