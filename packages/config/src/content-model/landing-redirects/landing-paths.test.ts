import { faker } from '@faker-js/faker';

import { mockUniqueSlugs } from '@shinefold/config/testing/unique-slugs';

import { descendantPaths, toPath } from './landing-paths';

faker.seed(8519);

const MOCK_SLUG = mockUniqueSlugs(['ROOT', 'SECTION', 'PAGE', 'CHILD']);
const MOCK_ROOT_PATH = `/${MOCK_SLUG.ROOT}`;
const MOCK_SECTION_PATH = `${MOCK_ROOT_PATH}/${MOCK_SLUG.SECTION}`;
const MOCK_PAGE_PATH = `${MOCK_ROOT_PATH}/${MOCK_SLUG.PAGE}`;

describe(toPath, () => {
  it('joins the slugs from the root down to the page', () => {
    expect(toPath([MOCK_SLUG.SECTION, MOCK_SLUG.ROOT])).toBe(MOCK_SECTION_PATH);
  });

  it.each([
    { case: 'no slugs', slugs: [] },
    { case: 'a missing slug', slugs: [MOCK_SLUG.SECTION, null] },
    { case: 'an empty slug', slugs: ['', MOCK_SLUG.ROOT] },
  ])('returns null for $case', ({ slugs }) => {
    expect(toPath(slugs)).toBeNull();
  });
});

describe(descendantPaths, () => {
  it('lists every path beneath the base, depth first', () => {
    expect(
      descendantPaths(MOCK_ROOT_PATH, [
        {
          slug: MOCK_SLUG.SECTION,
          children: [{ slug: MOCK_SLUG.CHILD, children: null }],
        },
        { slug: MOCK_SLUG.PAGE },
      ]),
    ).toEqual([
      MOCK_SECTION_PATH,
      `${MOCK_SECTION_PATH}/${MOCK_SLUG.CHILD}`,
      MOCK_PAGE_PATH,
    ]);
  });

  it('skips a node without a slug and everything under it', () => {
    expect(
      descendantPaths(MOCK_ROOT_PATH, [
        { slug: null, children: [{ slug: MOCK_SLUG.CHILD }] },
        { slug: MOCK_SLUG.PAGE },
      ]),
    ).toEqual([MOCK_PAGE_PATH]);
  });

  it.each([null, undefined])('lists nothing for %s', (nodes) => {
    expect(descendantPaths(MOCK_ROOT_PATH, nodes)).toEqual([]);
  });
});
