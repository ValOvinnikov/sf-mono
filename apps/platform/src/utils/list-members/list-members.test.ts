import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_SOCIAL_LINKS,
} from '@platform/testing/content-editor/fixtures';
import { SOCIAL_PROFILE_TYPE } from '@platform/utils/menu-items/footer-fields';
import { CONTENT_RULE } from '@shinefold/config/constants';
import { field, rule } from '@shinefold/config/content-model';

import {
  buildListMember,
  listMemberTypes,
  readMaxMembers,
  readOnceMemberTypes,
} from './list-members';

const MOCK_MAX = 3;
const MOCK_MEMBER_TYPE = SOCIAL_PROFILE_TYPE;
const MOCK_LIST = field.array(MOCK_SOCIAL_LINKS, {
  of: [field.named(MOCK_MEMBER_TYPE)],
  rules: [rule.max(MOCK_MAX)],
});

describe(listMemberTypes, () => {
  it('lists the object types a list holds', () => {
    expect(listMemberTypes(MOCK_LIST)?.map(({ type }) => type)).toEqual([
      MOCK_MEMBER_TYPE,
    ]);
  });

  it('gives nothing for a list with a member it cannot open', () => {
    const images = field.array('images', { of: [field.image()] });

    expect(listMemberTypes(images)).toBeUndefined();
  });
});

describe(buildListMember, () => {
  it('builds a new member of the type with its own key', () => {
    const [memberType] = listMemberTypes(MOCK_LIST) ?? [];
    const member = buildListMember(memberType!, MOCK_CONTENT_MODEL_CONTEXT);

    expect(member).toEqual(
      expect.objectContaining({
        _type: MOCK_MEMBER_TYPE,
        _key: expect.any(String),
      }),
    );
  });
});

describe(readMaxMembers, () => {
  it('reads the maximum from the list’s rules', () => {
    expect(readMaxMembers(MOCK_LIST)).toBe(MOCK_MAX);
  });
});

describe(readOnceMemberTypes, () => {
  it('reads the member types the list allows at most once', () => {
    const list = field.array(MOCK_SOCIAL_LINKS, {
      of: [field.named(MOCK_MEMBER_TYPE)],
      rules: [
        rule.named(CONTENT_RULE.ARRAY_TYPE_AT_MOST_ONCE, {
          type: MOCK_MEMBER_TYPE,
        }),
      ],
    });

    expect(readOnceMemberTypes(list)).toEqual([MOCK_MEMBER_TYPE]);
  });

  it('reads none from a list without that rule', () => {
    expect(readOnceMemberTypes(MOCK_LIST)).toEqual([]);
  });
});
