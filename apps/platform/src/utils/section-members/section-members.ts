import { LINK_SET_TYPES } from '@platform/constants/link-set-sections';
import { linkSetMembers } from '@platform/utils/menu-items/menu-link-members';
import {
  readReferenceId,
  readReferenceMembers,
} from '@platform/utils/reference-value/reference-value';
import {
  HERO_FIELD,
  MODULES_FIELD,
  type TContentPath,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { isOneOf, isPlainObject, isString } from '@shinefold/utils/primitives';
import { uniqueBy } from 'remeda';

export type TSectionMember = { id: string; prefix: TContentPath };

const moduleMembers = (value: unknown): TSectionMember[] =>
  readReferenceMembers(value).flatMap(({ _key: key, ...member }) => {
    const id = readReferenceId(member);

    return id && isString(key)
      ? [{ id, prefix: [MODULES_FIELD, { _key: key }] }]
      : [];
  });

export const sectionMembers = (
  document: TContentDocument,
): TSectionMember[] => {
  const heroId = readReferenceId(document[HERO_FIELD]);

  return uniqueBy(
    [
      ...(heroId ? [{ id: heroId, prefix: [HERO_FIELD] }] : []),
      ...moduleMembers(document[MODULES_FIELD]),
    ],
    ({ id }) => id,
  );
};

export const publishSetMembers = (
  document: TContentDocument,
): TSectionMember[] =>
  isOneOf(LINK_SET_TYPES, document._type)
    ? linkSetMembers(document)
    : sectionMembers(document);

export const repointSections = (
  document: TContentDocument,
  idByOriginal: Readonly<Record<string, string>>,
): TContentDocument => {
  const repoint = (value: unknown) => {
    const id = readReferenceId(value);
    const copyId = id && idByOriginal[id];

    return copyId && isPlainObject(value) ? { ...value, _ref: copyId } : value;
  };
  const { [HERO_FIELD]: hero, [MODULES_FIELD]: modules } = document;

  return {
    ...document,
    ...(hero ? { [HERO_FIELD]: repoint(hero) } : {}),
    ...(Array.isArray(modules)
      ? { [MODULES_FIELD]: modules.map(repoint) }
      : {}),
  };
};
