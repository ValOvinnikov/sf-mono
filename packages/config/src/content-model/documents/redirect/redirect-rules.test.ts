import { faker } from '@faker-js/faker';
import {
  REDIRECT_IS_AUTOMATIC_FIELD,
  REDIRECT_SOURCE_FIELD,
} from '@shinefold/config/content-model/fields';
import { routes } from '@shinefold/config/routes';
import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import {
  isAutomaticRedirect,
  isDestinationOtherThanSource,
  isNotHomePath,
  isSitePath,
} from './redirect-rules';

faker.seed(8374);

const MOCK_PATH = `/${faker.lorem.slug()}`;
const MOCK_OTHER_PATH = `/${faker.lorem.slug()}/${faker.lorem.slug()}`;
const HOME_PATH_CASE = 'the home path';

describe(isSitePath, () => {
  it.each([
    { case: 'no path', value: undefined, expected: true },
    { case: HOME_PATH_CASE, value: routes.home(), expected: true },
    { case: 'a nested path', value: MOCK_OTHER_PATH, expected: true },
    {
      case: 'a path without a leading slash',
      value: MOCK_PATH.slice(1),
      expected: false,
    },
    {
      case: 'a path with a trailing slash',
      value: `${MOCK_PATH}/`,
      expected: false,
    },
    {
      case: 'a path with a query',
      value: `${MOCK_PATH}?page=2`,
      expected: false,
    },
    {
      case: 'a path with a fragment',
      value: `${MOCK_PATH}#top`,
      expected: false,
    },
    { case: 'a path with a space', value: `${MOCK_PATH} x`, expected: false },
    {
      case: 'a full web address',
      value: `${faker.internet.url({ appendSlash: false })}${MOCK_PATH}`,
      expected: false,
    },
  ])(ANSWERS_CASE_TITLE, ({ value, expected }) => {
    expect(isSitePath(mockFieldScope({ value }))).toBe(expected);
  });
});

describe(isNotHomePath, () => {
  it.each([
    { case: HOME_PATH_CASE, value: routes.home(), expected: false },
    { case: 'another path', value: MOCK_PATH, expected: true },
    { case: 'no path', value: undefined, expected: true },
  ])(ANSWERS_CASE_TITLE, ({ value, expected }) => {
    expect(isNotHomePath(mockFieldScope({ value }))).toBe(expected);
  });
});

describe(isDestinationOtherThanSource, () => {
  it.each([
    { case: 'the source as destination', value: MOCK_PATH, expected: false },
    { case: 'another destination', value: MOCK_OTHER_PATH, expected: true },
    { case: 'no destination', value: undefined, expected: true },
  ])(ANSWERS_CASE_TITLE, ({ value, expected }) => {
    const scope = mockFieldScope({
      document: { [REDIRECT_SOURCE_FIELD]: MOCK_PATH },
      value,
    });

    expect(isDestinationOtherThanSource(scope)).toBe(expected);
  });
});

describe(isAutomaticRedirect, () => {
  it.each([
    { case: 'an automatic redirect', isAutomatic: true, expected: true },
    { case: 'a manual redirect', isAutomatic: false, expected: false },
    {
      case: 'a redirect with no origin',
      isAutomatic: undefined,
      expected: false,
    },
  ])(ANSWERS_CASE_TITLE, ({ isAutomatic, expected }) => {
    expect(
      isAutomaticRedirect(
        mockFieldScope({
          document: { [REDIRECT_IS_AUTOMATIC_FIELD]: isAutomatic },
        }),
      ),
    ).toBe(expected);
  });
});
