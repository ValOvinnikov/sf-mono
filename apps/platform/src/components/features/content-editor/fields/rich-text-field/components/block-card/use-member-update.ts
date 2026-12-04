'use client';

import { type Path, useEditor } from '@portabletext/editor';
import { keys, mapToObj, omit } from 'remeda';

import { sendBlockUpdate } from './send-block-update';

const MEMBER_IDENTITY = ['_key', '_type'] as const;

export const useMemberUpdate = (
  path: Path,
  member: Record<string, unknown>,
) => {
  const editor = useEditor();

  return {
    update: (props: Record<string, unknown>) =>
      sendBlockUpdate(editor, path, props),
    replace: (next: Record<string, unknown>) => {
      const cleared = mapToObj(keys(omit(member, MEMBER_IDENTITY)), (name) => [
        name,
        undefined,
      ]);

      sendBlockUpdate(editor, path, {
        ...cleared,
        ...omit(next, MEMBER_IDENTITY),
      });
    },
  };
};
