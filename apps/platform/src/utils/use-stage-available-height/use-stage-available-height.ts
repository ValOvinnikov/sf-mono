import { DEVICE_FRAME_VIEWPORT_ATTRIBUTE } from '@platform/constants/device-frame';
import type { TPreviewDevice } from '@platform/constants/preview';
import { useElementSize } from '@platform/utils/use-element-size/use-element-size';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

const VIEWPORT_SELECTOR = `[${DEVICE_FRAME_VIEWPORT_ATTRIBUTE}]`;

export const pageBottomPadding = (element: Element) => {
  let padding = 0;
  for (let node = element.parentElement; node; node = node.parentElement) {
    padding += parseFloat(getComputedStyle(node).paddingBottom) || 0;
  }
  return padding;
};

export type TStageRoom = {
  isScrollingWithPage: boolean;
  bottomRoom(root: Element): number;
  stageTop?(stageRect: DOMRect, root: Element): number;
  maxHeight?: number;
};

// What sits under the stage is read only when the frame re-fits, so text changing there never rescales the frame.
export const useStageAvailableHeight = (
  device: TPreviewDevice,
  {
    isScrollingWithPage,
    bottomRoom,
    stageTop: resolveStageTop,
    maxHeight = Number.POSITIVE_INFINITY,
  }: TStageRoom,
) => {
  const rootRef = useRef<TMaybeNull<HTMLDivElement>>(null);
  const stageRef = useRef<TMaybeNull<HTMLDivElement>>(null);
  const stage = useElementSize(stageRef);
  const [availableHeight, setAvailableHeight] =
    useState<TMaybeUndefined<number>>();

  const measure = useEffectEvent(() => {
    const rootElement = rootRef.current;
    const stageElement = stageRef.current;
    if (!rootElement || !stageElement) {
      return;
    }
    const viewportElement = stageElement.querySelector(VIEWPORT_SELECTOR);
    const stageRect = stageElement.getBoundingClientRect();
    if (!viewportElement || stageRect.height === 0) {
      return;
    }
    const stageChrome =
      stageRect.height - viewportElement.getBoundingClientRect().height;
    const belowStage =
      rootElement.getBoundingClientRect().bottom - stageRect.bottom;
    const stageTop = resolveStageTop
      ? resolveStageTop(stageRect, rootElement)
      : stageRect.top + (isScrollingWithPage ? window.scrollY : 0);
    const fitted = Math.max(
      0,
      Math.floor(
        window.innerHeight -
          stageTop -
          stageChrome -
          belowStage -
          bottomRoom(rootElement),
      ),
    );
    const next = Math.min(fitted, maxHeight);
    setAvailableHeight((previous) => (previous === next ? previous : next));
  });

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);

    return () => window.removeEventListener('resize', measure);
  }, [device, isScrollingWithPage, maxHeight, stage?.width, stage?.height]);

  return { rootRef, stageRef, availableHeight };
};
