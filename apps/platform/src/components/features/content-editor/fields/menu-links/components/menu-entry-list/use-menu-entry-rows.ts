import { readMenuItems } from '@platform/utils/menu-items/menu-items';
import type {
  TContentPath,
  TContentValue,
} from '@shinefold/config/content-model';

import { useMenuEntryMember } from '../../use-menu-entry-member';

export const useMenuEntryRows = (
  path: TContentPath,
  isSingle: boolean,
  members: readonly TContentValue[],
) => {
  const toRowMember = useMenuEntryMember((key) =>
    isSingle ? path : [...path, { _key: key }],
  );
  const entries = readMenuItems(members);
  const rows = entries.map((entry) =>
    toRowMember(
      entry,
      members.find((member) => member._key === entry.key),
    ),
  );

  return {
    entries,
    rows,
    titleOf: (key: string) => rows.find((row) => row.key === key)?.title ?? '',
  };
};
