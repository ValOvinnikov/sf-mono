import type { TMaybeNull, TNullable } from '@shinefold/config/types';
import { type TUser, users } from '@shinefold/db/schema/auth';
import {
  decryptOptionalPersonalValue,
  decryptPersonalValue,
  emailColumns,
  encryptPersonalValue,
} from '@shinefold/db/utils/personal-data/personal-data';
import { accountEmailIndex } from '@shinefold/utils/encryption';
import { isNull, isUndefined } from '@shinefold/utils/primitives';

type TUserPersonalColumns = Pick<
  TUser,
  'emailEncrypted' | 'emailIndex' | 'nameEncrypted'
>;

type TUserLabelColumns = Pick<TUser, 'emailEncrypted' | 'nameEncrypted'>;

// Drizzle nulls a left-joined nested selection when its first column is null, so the never-null key leads.
export const userLabelColumns = {
  id: users.id,
  nameEncrypted: users.nameEncrypted,
  emailEncrypted: users.emailEncrypted,
};

/** The encrypted and index columns for whichever of a user's email and name a write sets. */
export function userPersonalColumns({
  email,
  name,
}: {
  email?: string;
  name?: TNullable<string>;
}): Partial<TUserPersonalColumns> {
  return {
    ...(!isUndefined(email) && emailColumns(email, accountEmailIndex)),
    ...(!isUndefined(name) && {
      nameEncrypted: isNull(name) ? null : encryptPersonalValue(name),
    }),
  };
}

export function readUserPersonalData({
  emailEncrypted = null,
  nameEncrypted = null,
}: Partial<Pick<TUser, 'emailEncrypted' | 'nameEncrypted'>>): {
  email: string;
  name: TMaybeNull<string>;
} {
  if (isNull(emailEncrypted)) throw new Error('User has no email.');

  return {
    email: decryptPersonalValue(emailEncrypted),
    name: decryptOptionalPersonalValue(nameEncrypted),
  };
}

export function readUserNameOrEmail(
  columns: TMaybeNull<TUserLabelColumns>,
): TMaybeNull<string> {
  if (isNull(columns)) return null;

  const name = decryptOptionalPersonalValue(columns.nameEncrypted);

  return name || decryptOptionalPersonalValue(columns.emailEncrypted);
}
