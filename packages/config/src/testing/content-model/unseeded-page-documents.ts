import {
  pageHeadingBlock,
  reference,
  seo,
  slug,
} from '@shinefold/config/starter-content/starter-fields';
import { paragraphs } from '@shinefold/config/starter-content/starter-portable-text';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import {
  LEGAL_PAGE_KIND,
  LOCALE_ISO_CODES,
  type TLegalPageKind,
} from '@shinefold/config/constants';

const faker = createMockFaker(8371);

const TAG_TEMPLATE_ID = 'template-tag';

const mockPageFields = () => ({
  _id: faker.string.uuid(),
  language: LOCALE_ISO_CODES.EN,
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
  },
];
