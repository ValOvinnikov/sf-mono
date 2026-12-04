import { cookieListInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/cookie-list/cookie-list-insert';
import { findRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/registry';
import { POST_FIELD } from '@platform/constants/post-editor';
import {
  MOCK_MEMBER_KEY,
  MOCK_OTHER_MEMBER_KEY,
  MOCK_SOCIAL_LINKS,
} from '@platform/testing/content-editor/fixtures';
import {
  PERSON_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
  POST_PAGE_TYPE,
} from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';
import { BODY_FIELD } from '@shinefold/config/content-model/fields';

import { contentFieldAt } from './content-field-at';

vi.mock(
  '@platform/components/features/content-editor/fields/rich-text-field/inserts/registry',
);

const MOCK_DOCUMENT = {
  [MOCK_SOCIAL_LINKS]: [{ _key: MOCK_MEMBER_KEY, _type: 'socialProfile' }],
};
const PERSON = findContentType(PERSON_TYPE);
const PERSON_FIELDS = PERSON && 'fields' in PERSON ? PERSON.fields : [];
const ROOT = { name: PERSON_TYPE, fields: PERSON_FIELDS };
const POST = findContentType(POST_PAGE_TYPE);
const POST_ROOT = {
  name: POST_PAGE_TYPE,
  fields: POST && 'fields' in POST ? POST.fields : [],
};
const MOCK_ASIDE_PATH = [POST_FIELD.CONTENT, { _key: MOCK_MEMBER_KEY }, 'kind'];
const MOCK_POST = {
  [POST_FIELD.CONTENT]: [
    { _key: MOCK_MEMBER_KEY, _type: PORTABLE_TEXT_BLOCK_TYPE.ASIDE },
  ],
};

const MOCK_NESTED_ASIDE_PATH = [
  POST_FIELD.CONTENT,
  { _key: MOCK_MEMBER_KEY },
  BODY_FIELD,
  { _key: MOCK_OTHER_MEMBER_KEY },
  'kind',
];
const MOCK_POST_WITH_NESTED_ASIDE = {
  [POST_FIELD.CONTENT]: [
    {
      _key: MOCK_MEMBER_KEY,
      _type: PORTABLE_TEXT_BLOCK_TYPE.EXPANDABLE_SECTION,
      [BODY_FIELD]: [
        { _key: MOCK_OTHER_MEMBER_KEY, _type: PORTABLE_TEXT_BLOCK_TYPE.ASIDE },
      ],
    },
  ],
};

describe(contentFieldAt, () => {
  it('finds a field inside an array member through its type', () => {
    const at = contentFieldAt(
      ROOT,
      [MOCK_SOCIAL_LINKS, { _key: MOCK_MEMBER_KEY }, 'platform'],
      MOCK_DOCUMENT,
    );

    expect(at?.copyKey).toBe('socialProfile.fields.platform');
    expect(at?.steps).toEqual([
      { name: MOCK_SOCIAL_LINKS, containerType: undefined },
      { memberKey: MOCK_MEMBER_KEY },
      { name: 'platform', containerType: undefined },
    ]);
  });

  it('finds nothing under a member that is not there', () => {
    expect(
      contentFieldAt(
        ROOT,
        [MOCK_SOCIAL_LINKS, { _key: 'missing' }, 'platform'],
        MOCK_DOCUMENT,
      ),
    ).toBeUndefined();
  });

  it('stops at the rich text for a member with no form', () => {
    const at = contentFieldAt(POST_ROOT, MOCK_ASIDE_PATH, MOCK_POST);

    expect(at?.field.name).toBe(POST_FIELD.CONTENT);
    expect(at?.blockType).toBeUndefined();
    expect(at?.steps).toEqual([
      { name: POST_FIELD.CONTENT, containerType: undefined },
    ]);
  });

  describe('with a rich text insert that has a form', () => {
    beforeEach(() => {
      vi.mocked(findRichTextInsert).mockReturnValue({
        ...cookieListInsert,
        Form: () => null,
      });
    });

    it('finds a field inside a rich text member whose insert has a form', () => {
      const at = contentFieldAt(POST_ROOT, MOCK_ASIDE_PATH, MOCK_POST);

      expect(at?.copyKey).toBe('aside.fields.kind');
      expect(at?.blockType).toBe(PORTABLE_TEXT_BLOCK_TYPE.ASIDE);
      expect(at?.steps).toEqual([
        { name: POST_FIELD.CONTENT, containerType: undefined },
        { memberKey: MOCK_MEMBER_KEY },
        { name: 'kind', containerType: undefined },
      ]);
    });

    it('names the innermost block for a field in a block nested in another', () => {
      const at = contentFieldAt(
        POST_ROOT,
        MOCK_NESTED_ASIDE_PATH,
        MOCK_POST_WITH_NESTED_ASIDE,
      );

      expect(at?.blockType).toBe(PORTABLE_TEXT_BLOCK_TYPE.ASIDE);
    });
  });
});
