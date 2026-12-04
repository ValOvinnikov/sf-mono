'use client';

import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import type { TLinkCardTarget } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/use-link-card';
import { useRef } from 'react';

export const useLinkCardActions = ({
  element,
  editor,
  annotation,
  hoveredPath,
}: TLinkCardTarget) => {
  const { openDialog, dismissCard } = useRichTextLinks();
  const popupRef = useRef<HTMLDivElement>(null);

  return {
    popupRef,
    edit: () => {
      dismissCard();
      openDialog(
        hoveredPath
          ? {
              editor,
              clickedTarget: {
                selection: {
                  anchor: { path: hoveredPath, offset: 0 },
                  focus: { path: hoveredPath, offset: 0 },
                },
                blockPath: hoveredPath.slice(0, -2),
                annotation,
              },
            }
          : { editor },
      );
    },
    close: (event: Event) => {
      const isOnLink =
        event.target instanceof Node && element.contains(event.target);
      if (isOnLink) return;

      const hasFocus = popupRef.current?.contains(document.activeElement);
      dismissCard();
      if (hasFocus) editor.send({ type: 'focus' });
    },
  };
};
