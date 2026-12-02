import {
  countMemberSegments,
  startsWithContentPath,
  toContentPathKey,
} from './content-path';

const MOCK_MEMBER = { _key: 'a1' };
const MOCK_PATH = ['items', MOCK_MEMBER, 'title'];

describe(startsWithContentPath, () => {
  it('matches a prefix that names the same member', () => {
    expect(startsWithContentPath(MOCK_PATH, ['items', { _key: 'a1' }])).toBe(
      true,
    );
  });

  it('rejects a prefix naming another member', () => {
    expect(startsWithContentPath(MOCK_PATH, ['items', { _key: 'b2' }])).toBe(
      false,
    );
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
