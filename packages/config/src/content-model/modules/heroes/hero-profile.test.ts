import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { isRoleShown } from './hero-profile';

describe(isRoleShown, () => {
  it.each([
    { case: 'the role switched on', showRole: true, expected: true },
    { case: 'the role left unset', showRole: undefined, expected: true },
    { case: 'the role switched off', showRole: false, expected: false },
  ])('answers $case', ({ showRole, expected }) => {
    expect(isRoleShown(mockFieldScope({ parent: { showRole } }))).toBe(
      expected,
    );
  });
});
