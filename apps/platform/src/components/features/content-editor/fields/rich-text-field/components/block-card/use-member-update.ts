'use client';

import { type Path, useEditor } from '@portabletext/editor';
import { hasLength } from '@shinefold/utils/primitives';
import { keys, omit } from 'remeda';

const MEMBER_IDENTITY = ['_key', '_type'] as const;

export const useMemberUpdate = (
  path: Path,
  member: Record<string, unknown>,
) => {
  const editor = useEditor();

  return {
    update: (props: Record<string, unknown>) =>
      editor.send({ type: 'block.set', at: path, props }),
    replace: (next: Record<string, unknown>) => {
      const props = omit(next, MEMBER_IDENTITY);
      const dropped = keys(omit(member, MEMBER_IDENTITY)).filter(
        (name) => !(name in props),
      );

      if (hasLength(dropped)) {
        editor.send({ type: 'block.unset', at: path, props: dropped });
      }
      editor.send({ type: 'block.set', at: path, props });
    },
  };
};
