import {
  LOCALIZED_ENTRY_VALUE_FIELD,
  readObject,
  type TContentPath,
  type TRuleProblem,
  type TContentValue,
} from '@shinefold/config/content-model/format';

import { checkMembers } from './rich-text';

type TCheckEntry = (
  entryValue: unknown,
  entryPath: TContentPath,
  entry: TContentValue,
) => TRuleProblem[];

export const checkLocalizedEntries = (
  value: unknown,
  path: TContentPath,
  checkEntry: TCheckEntry,
): TRuleProblem[] =>
  checkMembers(value, path, (member, memberPath) => {
    const entry = readObject(member);

    return checkEntry(
      entry.value,
      [...memberPath, LOCALIZED_ENTRY_VALUE_FIELD],
      entry,
    );
  });
