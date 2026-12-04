import {
  MOCK_MEMBER_KEY,
  MOCK_OTHER_MEMBER_KEY,
} from '@platform/testing/content-editor/fixtures';

import {
  countMemberSegments,
  fromContentPathKey,
  startsWithContentPath,
  toContentPathKey,
} from './content-path';

const MOCK_MEMBER = { _key: MOCK_MEMBER_KEY };
const MOCK_PATH = ['items', MOCK_MEMBER, 'title'];

describe(startsWithContentPath, () => {
  it('matches a prefix that names the same member', () => {
    expect(startsWithContentPath(MOCK_PATH, ['items', MOCK_MEMBER])).toBe(true);
  });

  it('rejects a prefix naming another member', () => {
    expect(
      startsWithContentPath(MOCK_PATH, [
        'items',
        { _key: MOCK_OTHER_MEMBER_KEY },
      ]),
    ).toBe(false);
  });
});

describe(toContentPathKey, () => {
  it('tells a member apart from a field of the same name', () => {
    expect(toContentPathKey(['items', MOCK_MEMBER])).not.toBe(
      toContentPathKey(['items', MOCK_MEMBER._key]),
    );
  });
});

describe(countMemberSegments, () => {
  it('counts only the member steps', () => {
    expect(countMemberSegments(MOCK_PATH)).toBe(1);
  });
});

describe(fromContentPathKey, () => {
  it.each([
    { case: 'a keyed member', path: MOCK_PATH },
    { case: 'an unkeyed member', path: ['labels', 0, 'link'] },
  ])('reads back a path through $case', ({ path }) => {
    expect(fromContentPathKey(toContentPathKey(path))).toEqual(path);
  });
});
