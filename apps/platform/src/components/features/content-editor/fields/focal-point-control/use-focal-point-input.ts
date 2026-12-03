import {
  FOCAL_POINT_CENTRE,
  FOCAL_POINT_LARGE_STEP,
  FOCAL_POINT_STEP,
} from '@platform/constants/focal-point';
import { KEY } from '@platform/constants/keyboard';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { type KeyboardEvent, type PointerEvent, useRef } from 'react';

import { toPercentStepFraction } from './focal-point-percent';

const KEY_DIRECTIONS: Partial<Record<string, TFocalPoint>> = {
  [KEY.ARROW_LEFT]: { x: -1, y: 0 },
  [KEY.ARROW_RIGHT]: { x: 1, y: 0 },
  [KEY.ARROW_UP]: { x: 0, y: -1 },
  [KEY.ARROW_DOWN]: { x: 0, y: 1 },
};

type TFocalPointInputOptions = {
  point: TFocalPoint;
  onChange: (point: TFocalPoint) => void;
  isReadOnly: boolean;
};

export const useFocalPointInput = ({
  point,
  onChange,
  isReadOnly,
}: TFocalPointInputOptions) => {
  const pointRef = useRef<HTMLButtonElement>(null);
  const isDraggingRef = useRef(false);

  const moveTo = (event: PointerEvent<HTMLElement>) => {
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    onChange({
      x: toPercentStepFraction((event.clientX - left) / width),
      y: toPercentStepFraction((event.clientY - top) / height),
    });
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
  };

  return {
    pointRef,
    frameHandlers: isReadOnly
      ? {}
      : {
          onPointerDown: (event: PointerEvent<HTMLElement>) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            isDraggingRef.current = true;
            pointRef.current?.focus({ preventScroll: true });
            moveTo(event);
          },
          onPointerMove: (event: PointerEvent<HTMLElement>) => {
            if (isDraggingRef.current) moveTo(event);
          },
          onPointerUp: stopDragging,
          onPointerCancel: stopDragging,
        },
    onPointKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (isReadOnly) return;
      if (event.key === KEY.HOME) {
        event.preventDefault();
        onChange(FOCAL_POINT_CENTRE);
        return;
      }
      const direction = KEY_DIRECTIONS[event.key];
      if (!direction) return;
      event.preventDefault();
      const step = event.shiftKey ? FOCAL_POINT_LARGE_STEP : FOCAL_POINT_STEP;
      onChange({
        x: toPercentStepFraction(point.x + direction.x * step),
        y: toPercentStepFraction(point.y + direction.y * step),
      });
    },
  };
};
