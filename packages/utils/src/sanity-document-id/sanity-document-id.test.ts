import {
  isVersionId,
  toDraftId,
  toPublishedId,
  VERSION_ID_PREFIX,
} from './sanity-document-id';

const MOCK_PUBLISHED_ID = 'post-1';
const MOCK_DRAFT_ID = `drafts.${MOCK_PUBLISHED_ID}`;
const MOCK_VERSION_ID = `${VERSION_ID_PREFIX}release-1.${MOCK_PUBLISHED_ID}`;
const RELEASE_VERSION_LABEL = 'a release version id';
const ID_FORMS = [
  ['a published id', MOCK_PUBLISHED_ID],
  ['a draft id', MOCK_DRAFT_ID],
] as const;

describe(toDraftId, () => {
  it.each(ID_FORMS)('turns %s into the draft id', (_label, id) => {
    expect(toDraftId(id)).toBe(MOCK_DRAFT_ID);
  });
});

describe(toPublishedId, () => {
  it.each([...ID_FORMS, [RELEASE_VERSION_LABEL, MOCK_VERSION_ID] as const])(
    'turns %s into the published id',
    (_label, id) => {
      expect(toPublishedId(id)).toBe(MOCK_PUBLISHED_ID);
    },
  );
});

describe(isVersionId, () => {
  it.each([
    [RELEASE_VERSION_LABEL, MOCK_VERSION_ID, true] as const,
    ...ID_FORMS.map(([label, id]) => [label, id, false] as const),
  ])('tells whether %s is a release version', (_label, id, isVersion) => {
    expect(isVersionId(id)).toBe(isVersion);
  });
});
