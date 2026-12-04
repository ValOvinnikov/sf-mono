import { readObject, type TContentPath } from '@shinefold/config/content-model';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import { entries } from 'remeda';

const memberSegment = (
  member: unknown,
  index: number,
): TContentPath[number] => {
  const { _key: key } = readObject(member);

  return isString(key) ? { _key: key } : index;
};

const pathsIn = (
  value: unknown,
  id: string,
  path: TContentPath,
): TContentPath[] => {
  if (Array.isArray(value)) {
    return value.flatMap((member: unknown, index) =>
      pathsIn(member, id, [...path, memberSegment(member, index)]),
    );
  }

  if (!isPlainObject(value)) return [];

  const { _ref: ref, _weak: isWeak } = value;
  if (ref === id) return isWeak === true ? [] : [path];

  return entries(value).flatMap(([name, child]) =>
    pathsIn(child, id, [...path, name]),
  );
};

export const strongReferencePaths = (
  document: unknown,
  id: string,
): TContentPath[] => pathsIn(document, id, []);
