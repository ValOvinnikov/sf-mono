import { isPlainObject, isString } from '@shinefold/utils/primitives';

export function collectReferenceIds(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(collectReferenceIds);
  if (!isPlainObject(value)) return [];

  const { _ref, ...fields } = value;

  return [
    ...(isString(_ref) ? [_ref] : []),
    ...Object.values(fields).flatMap(collectReferenceIds),
  ];
}
