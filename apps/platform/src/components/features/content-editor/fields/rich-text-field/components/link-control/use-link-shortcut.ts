'use client';

import { selectActiveLinkAnnotation } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/use-link-annotation';
import { useEditor } from '@portabletext/editor';
import { defineBehavior, effect } from '@portabletext/editor/behaviors';
import * as selectors from '@portabletext/editor/selectors';
import { link } from '@portabletext/keyboard-shortcuts';
import { useEffect, useRef } from 'react';

export const useLinkShortcut = (onOpen: () => void) => {
  const editor = useEditor();
  const openRef = useRef(onOpen);

  useEffect(() => {
    openRef.current = onOpen;
  });

  useEffect(
    () =>
      editor.registerBehavior({
        behavior: defineBehavior({
          on: 'keyboard.keydown',
          guard: ({ snapshot, event: { originEvent } }) =>
            link.guard(originEvent) &&
            (selectors.isSelectionExpanded(snapshot) ||
              Boolean(selectActiveLinkAnnotation(snapshot))),
          actions: [() => [effect(() => openRef.current())]],
        }),
      }),
    [editor],
  );
};
