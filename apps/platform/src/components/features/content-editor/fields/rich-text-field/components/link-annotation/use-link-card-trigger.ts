'use client';

import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import type { TLinkCardTarget } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/use-link-card';
import {
  type AnnotationRenderProps,
  type Path,
  useEditor,
} from '@portabletext/editor';
import { type PointerEvent, useEffect, useEffectEvent, useRef } from 'react';

const TOUCH_POINTER = 'touch';

export const useLinkCardTrigger = ({
  annotation,
  focused,
  path,
  readOnly,
}: AnnotationRenderProps) => {
  const editor = useEditor();
  const { pointAtLink, pointAway, showCaretCard, hideCaretCard } =
    useRichTextLinks();
  const ref = useRef<HTMLSpanElement>(null);

  const targetAt = (
    element: HTMLElement,
    hoveredPath?: Path,
  ): TLinkCardTarget => ({
    element,
    editor,
    annotation,
    isReadOnly: readOnly,
    hoveredPath,
  });

  const showAtCaret = useEffectEvent((element: HTMLElement) =>
    showCaretCard(targetAt(element)),
  );
  const hideAtCaret = useEffectEvent((element: HTMLElement) =>
    hideCaretCard(element),
  );

  useEffect(() => {
    const element = ref.current;
    if (!focused || !element) return;
    showAtCaret(element);

    return () => hideAtCaret(element);
  }, [focused, annotation]);

  return {
    ref,
    onPointerEnter: ({
      currentTarget,
      pointerType,
    }: PointerEvent<HTMLElement>) => {
      if (pointerType !== TOUCH_POINTER) {
        pointAtLink(targetAt(currentTarget, path));
      }
    },
    onPointerLeave: pointAway,
  };
};
