'use client';

import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import { findRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/registry';
import { KEY } from '@platform/constants/keyboard';
import { useEditor } from '@portabletext/editor';
import { defineBehavior, effect } from '@portabletext/editor/behaviors';
import * as selectors from '@portabletext/editor/selectors';
import { useEffect } from 'react';

export const useBlockEnter = () => {
  const editor = useEditor();
  const { setOpenKey } = useRichTextInsertsContext();

  useEffect(
    () =>
      editor.registerBehavior({
        behavior: defineBehavior({
          on: 'keyboard.keydown',
          guard: ({ snapshot, event: { originEvent } }) => {
            const block = selectors.getFocusBlockObject(snapshot)?.node;

            return originEvent.key === KEY.ENTER &&
              block &&
              findRichTextInsert(block._type)?.Form
              ? { key: block._key }
              : false;
          },
          actions: [(_, { key }) => [effect(() => setOpenKey(key))]],
        }),
      }),
    [editor, setOpenKey],
  );
};
