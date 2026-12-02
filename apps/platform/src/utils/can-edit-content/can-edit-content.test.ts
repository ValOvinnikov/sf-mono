import { CONTENT_SOURCE, MEMBERSHIP_ROLE } from '@shinefold/db/constants';

import { canEditContent } from './can-edit-content';

describe(canEditContent, () => {
  it.each([MEMBERSHIP_ROLE.OWNER, MEMBERSHIP_ROLE.EDITOR])(
    'lets the %s of a Postgres site edit',
    (role) => {
      expect(canEditContent(CONTENT_SOURCE.POSTGRES, role)).toBe(true);
    },
  );

  it('keeps a reader of a Postgres site out', () => {
    expect(
      canEditContent(CONTENT_SOURCE.POSTGRES, MEMBERSHIP_ROLE.READER),
    ).toBe(false);
  });

  it('keeps everyone out of a Sanity site', () => {
    expect(canEditContent(CONTENT_SOURCE.SANITY, MEMBERSHIP_ROLE.OWNER)).toBe(
      false,
    );
  });
});
