import type { EditorSelection, EditorSnapshot } from '@portabletext/editor';
import { getBlockEndPoint } from '@portabletext/editor/utils';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const endOfBlockBefore = (
  { context }: EditorSnapshot,
  key: string,
): TMaybeUndefined<EditorSelection> => {
  const index = context.value.findIndex((block) => block._key === key);
  const before = context.value[index - 1];

  if (!before) return undefined;

  const end = getBlockEndPoint({
    context,
    block: { node: before, path: [{ _key: before._key }] },
  });

  return { anchor: end, focus: end };
};
