import {
  readReferenceId,
  readReferenceMembers,
  toReference,
} from '@platform/utils/reference-value/reference-value';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type {
  TContentPath,
  TContentValue,
} from '@shinefold/config/content-model';
import type {
  LinkRef,
  LinkRefWithSubItems,
  Settings_navigation,
} from '@shinefold/config/content-model/generated/content-types';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';
import { omit } from 'remeda';

import { COOKIE_SETTINGS_ITEM_TYPE } from './footer-fields';

export const MENU_ITEMS_FIELD: keyof Settings_navigation = 'items';

export const HEADER_ACTION_FIELD: keyof Settings_navigation = 'headerAction';

export const MENU_LINK_FIELD: keyof LinkRef = 'link';

export const SUB_ITEMS_FIELD: keyof LinkRefWithSubItems = 'subItems';

export const MENU_ITEM_WITH_SUB_ITEMS_TYPE: LinkRefWithSubItems['_type'] =
  'linkRefWithSubItems';

type TMenuEntry = {
  key: string;
  type: TMaybeUndefined<string>;
  linkId: TMaybeUndefined<string>;
};

export type TMenuItem = TMenuEntry & {
  subItems: TMaybeUndefined<TMenuEntry[]>;
};

const toEntry = (member: TContentValue): TMaybeUndefined<TMenuEntry> =>
  isString(member._key)
    ? {
        key: member._key,
        type: isString(member._type) ? member._type : undefined,
        linkId: readReferenceId(member[MENU_LINK_FIELD]),
      }
    : undefined;

const readMenuEntries = (value: unknown): TMenuEntry[] =>
  readReferenceMembers(value).flatMap((member) => toEntry(member) ?? []);

export const readMenuItems = (value: unknown): TMenuItem[] =>
  readReferenceMembers(value).flatMap((member) => {
    const entry = toEntry(member);
    if (!entry) return [];

    return [
      {
        ...entry,
        subItems:
          member._type === MENU_ITEM_WITH_SUB_ITEMS_TYPE
            ? readMenuEntries(member[SUB_ITEMS_FIELD])
            : undefined,
      },
    ];
  });

export const toMenuEntryValue = (
  linkId: string,
  type: string = PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
): TContentValue => ({
  _key: crypto.randomUUID(),
  _type: type,
  [MENU_LINK_FIELD]: toReference(linkId),
});

export const toKeyedValue = (type: string): TContentValue => ({
  _key: crypto.randomUUID(),
  _type: type,
});

export const isLinkMemberType = (type: string) =>
  type !== COOKIE_SETTINGS_ITEM_TYPE;

export const withSubItems = (
  member: TContentValue,
  subItems: readonly TContentValue[],
): TContentValue =>
  hasLength(subItems)
    ? {
        ...member,
        _type: MENU_ITEM_WITH_SUB_ITEMS_TYPE,
        [SUB_ITEMS_FIELD]: subItems,
      }
    : {
        ...omit(member, [SUB_ITEMS_FIELD]),
        _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
      };

export const toHeaderActionEntries = (value: unknown): TContentValue[] =>
  value
    ? [
        {
          _key: HEADER_ACTION_FIELD,
          _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
          [MENU_LINK_FIELD]: value,
        },
      ]
    : [];

export const splitMenuEntryReveal = (
  path: TContentPath,
): {
  link: TMaybeUndefined<TContentPath>;
  subItems: TMaybeUndefined<TContentPath>;
} => {
  const [segment, ...rest] = path;

  if (segment === SUB_ITEMS_FIELD) return { link: undefined, subItems: rest };

  return {
    link: segment === MENU_LINK_FIELD ? rest : path,
    subItems: undefined,
  };
};

export const subItemMembersOf = (
  members: readonly TContentValue[],
  key: string,
): TContentValue[] =>
  readReferenceMembers(
    members.find((member) => member._key === key)?.[SUB_ITEMS_FIELD],
  );
