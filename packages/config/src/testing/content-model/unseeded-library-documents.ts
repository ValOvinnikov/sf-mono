import { faker } from '@faker-js/faker';
import {
  localizedString,
  localizedText,
} from '@shinefold/config/starter-content/starter-fields';
import { MOCK_PUBLISHED_AT } from '@shinefold/config/testing/starter-published-at';

import { LOCALE_ISO_CODES, REDIRECT_STATUS } from '@shinefold/config/constants';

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
