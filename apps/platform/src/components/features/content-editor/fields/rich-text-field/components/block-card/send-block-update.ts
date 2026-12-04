import type { Editor, Path } from '@portabletext/editor';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import * as R from 'remeda';

export const sendBlockUpdate = (
  editor: Editor,
  at: Path,
  props: Record<string, unknown>,
) => {
  const cleared = R.keys(R.pickBy(props, isUndefined));

  editor.send({ type: 'block.set', at, props: R.omit(props, cleared) });
  if (hasLength(cleared)) {
    editor.send({ type: 'block.unset', at, props: cleared });
  }
};
