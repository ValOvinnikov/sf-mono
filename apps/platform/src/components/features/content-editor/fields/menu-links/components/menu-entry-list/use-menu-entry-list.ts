import { arrayMove } from '@dnd-kit/sortable';
import { useOpenListRows } from '@platform/components/features/content-editor/fields/sortable-list-field';
import { isMemberSegment } from '@platform/utils/content-path/content-path';
import {
  isLinkMemberType,
  splitMenuEntryReveal,
  toKeyedValue,
  toMenuEntryValue,
  withSubItems,
} from '@platform/utils/menu-items/menu-items';
import type {
  TContentPath,
  TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

import { useMenuLinks } from '../../menu-links-context';

type TRevealedEntry = { key: string; path: TContentPath };

type TMenuEntryListState = {
  members: readonly TContentValue[];
  onChange: (members: TContentValue[]) => void;
  revealPath: TMaybeUndefined<TContentPath>;
  isSingle: boolean;
};

export const useMenuEntryList = ({
  members,
  onChange,
  revealPath,
  isSingle,
}: TMenuEntryListState) => {
  const { createLink } = useMenuLinks();
  const rows = useOpenListRows();
  const [handledReveal, setHandledReveal] =
    useState<TMaybeUndefined<TContentPath>>();
  const [revealed, setRevealed] = useState<TMaybeUndefined<TRevealedEntry>>();

  if (revealPath !== handledReveal) {
    setHandledReveal(revealPath);
    const [member, ...inner] = revealPath ?? [];
    if (member && isMemberSegment(member)) {
      rows.open(member._key);
      setRevealed({ key: member._key, path: inner });
    }
  }

  return {
    openKey: rows.openKey,
    hasOpened: rows.hasOpened,
    open: rows.open,
    revealedPathOf: (key: string) =>
      revealed?.key === key ? revealed.path : undefined,
    revealOf: (key: string) =>
      revealed?.key === key ? splitMenuEntryReveal(revealed.path) : undefined,
    move: (from: number, to: number) =>
      onChange(arrayMove([...members], from, to)),
    add: async (type: string) => {
      if (!isLinkMemberType(type)) {
        onChange([...members, toKeyedValue(type)]);
        return;
      }
      const linkId = await createLink();
      if (!linkId) return;
      const member = toMenuEntryValue(linkId, type);
      onChange([...members, member]);
      if (!isSingle) rows.open(String(member._key));
    },
    remove: (key: string) =>
      rows.removeAfterSaving(key, () =>
        onChange(members.filter((member) => member._key !== key)),
      ),
    changeSubItems: (key: string, subItems: TContentValue[]) =>
      onChange(
        members.map((member) =>
          member._key === key ? withSubItems(member, subItems) : member,
        ),
      ),
  };
};
