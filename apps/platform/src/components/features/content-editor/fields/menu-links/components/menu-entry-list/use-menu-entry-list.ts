import { arrayMove } from '@dnd-kit/sortable';
import { useSavePendingDrafts } from '@platform/components/features/content-editor/fields/in-place-document';
import { isMemberSegment } from '@platform/utils/content-path/content-path';
import {
  splitMenuEntryReveal,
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
  const savePendingDrafts = useSavePendingDrafts();
  const [openKey, setOpenKey] = useState<TMaybeUndefined<string>>();
  const [openedKeys, setOpenedKeys] = useState<readonly string[]>([]);
  const [handledReveal, setHandledReveal] =
    useState<TMaybeUndefined<TContentPath>>();
  const [revealed, setRevealed] = useState<TMaybeUndefined<TRevealedEntry>>();

  const open = (key: TMaybeUndefined<string>) => {
    setOpenKey(key);
    if (key && !openedKeys.includes(key)) setOpenedKeys([...openedKeys, key]);
  };

  if (revealPath !== handledReveal) {
    setHandledReveal(revealPath);
    const [member, ...inner] = revealPath ?? [];
    if (member && isMemberSegment(member)) {
      open(member._key);
      setRevealed({ key: member._key, path: inner });
    }
  }

  return {
    openKey,
    openedKeys,
    open,
    revealOf: (key: string) =>
      revealed?.key === key ? splitMenuEntryReveal(revealed.path) : undefined,
    move: (from: number, to: number) =>
      onChange(arrayMove([...members], from, to)),
    add: async () => {
      const linkId = await createLink();
      if (!linkId) return;
      const member = toMenuEntryValue(linkId);
      onChange([...members, member]);
      if (!isSingle) open(String(member._key));
    },
    remove: async (key: string) => {
      if (!(await savePendingDrafts())) return;
      if (openKey === key) open(undefined);
      onChange(members.filter((member) => member._key !== key));
    },
    changeSubItems: (key: string, subItems: TContentValue[]) =>
      onChange(
        members.map((member) =>
          member._key === key ? withSubItems(member, subItems) : member,
        ),
      ),
  };
};
