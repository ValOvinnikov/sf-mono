import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { withHrefSearchParam } from './href-search-param';

const hrefFaker = createMockFaker(8514);
const MOCK_PATH = `/${hrefFaker.lorem.slug()}`;
const MOCK_NAME = hrefFaker.lorem.word();
const MOCK_VALUE = hrefFaker.lorem.word();
const MOCK_OTHER_QUERY = new URLSearchParams({
  [hrefFaker.lorem.word()]: hrefFaker.lorem.word(),
}).toString();
const MOCK_FRAGMENT = hrefFaker.lorem.word();
const MOCK_PARAM = new URLSearchParams({ [MOCK_NAME]: MOCK_VALUE }).toString();

describe(withHrefSearchParam, () => {
  it('adds the parameter to an href without a query', () => {
    expect(withHrefSearchParam(MOCK_PATH, MOCK_NAME, MOCK_VALUE)).toBe(
      `${MOCK_PATH}?${MOCK_PARAM}`,
    );
  });

  it('keeps the query and fragment the href already has', () => {
    expect(
      withHrefSearchParam(
        `${MOCK_PATH}?${MOCK_OTHER_QUERY}#${MOCK_FRAGMENT}`,
        MOCK_NAME,
        MOCK_VALUE,
      ),
    ).toBe(`${MOCK_PATH}?${MOCK_OTHER_QUERY}&${MOCK_PARAM}#${MOCK_FRAGMENT}`);
  });

  it('removes the parameter when there is no value', () => {
    expect(
      withHrefSearchParam(`${MOCK_PATH}?${MOCK_PARAM}`, MOCK_NAME, undefined),
    ).toBe(MOCK_PATH);
  });

  it('returns an href it does not change as it was', () => {
    const href = `${MOCK_PATH}#${MOCK_FRAGMENT}`;

    expect(withHrefSearchParam(href, MOCK_NAME, undefined)).toBe(href);
  });
});
