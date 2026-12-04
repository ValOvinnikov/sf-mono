import {
  MOCK_USER_EMAIL,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import {
  decryptTestPersonalValue,
  testPersonalEmailIndex,
} from '@shinefold/db/testing/personal-data';

import {
  readUserNameOrEmail,
  readUserPersonalData,
  userPersonalColumns,
} from './user-personal-data';

describe(userPersonalColumns, () => {
  it('encrypts and indexes the email and encrypts the name', () => {
    const { emailEncrypted, emailIndex, nameEncrypted } = userPersonalColumns({
      email: MOCK_USER_EMAIL,
      name: MOCK_USER_NAME,
    });

    expect(decryptTestPersonalValue(emailEncrypted ?? null)).toBe(
      MOCK_USER_EMAIL,
    );
    expect(emailIndex).toBe(testPersonalEmailIndex(MOCK_USER_EMAIL));
    expect(decryptTestPersonalValue(nameEncrypted ?? null)).toBe(
      MOCK_USER_NAME,
    );
  });

  it('clears the encrypted name when the name is cleared', () => {
    expect(userPersonalColumns({ name: null })).toEqual({
      nameEncrypted: null,
    });
  });

  it('writes nothing for fields the write leaves alone', () => {
    expect(userPersonalColumns({})).toEqual({});
  });
});

const { emailEncrypted = null, nameEncrypted = null } = userPersonalColumns({
  email: MOCK_USER_EMAIL,
  name: MOCK_USER_NAME,
});

describe(readUserPersonalData, () => {
  it('reads back the email and name it was given', () => {
    const result = readUserPersonalData({ emailEncrypted, nameEncrypted });

    expect(result).toEqual({ email: MOCK_USER_EMAIL, name: MOCK_USER_NAME });
  });

  it('reads a user without a name as nameless', () => {
    const result = readUserPersonalData({
      emailEncrypted,
      nameEncrypted: null,
    });

    expect(result).toEqual({ email: MOCK_USER_EMAIL, name: null });
  });

  it('refuses a user with no email', () => {
    expect(() =>
      readUserPersonalData({ emailEncrypted: null, nameEncrypted: null }),
    ).toThrow();
  });
});

describe(readUserNameOrEmail, () => {
  it.each([
    { case: 'their name', name: nameEncrypted, expected: MOCK_USER_NAME },
    {
      case: 'their email address when they have no name',
      name: null,
      expected: MOCK_USER_EMAIL,
    },
  ])('names a user by $case', ({ name, expected }) => {
    expect(readUserNameOrEmail({ emailEncrypted, nameEncrypted: name })).toBe(
      expected,
    );
  });

  it('names no one for a user that no longer exists', () => {
    expect(readUserNameOrEmail(null)).toBeNull();
  });
});
