import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useRef, useState, type DragEvent } from 'react';

const FILES_DRAG_TYPE = 'Files';

const carriesFiles = (event: DragEvent) =>
  event.dataTransfer.types.includes(FILES_DRAG_TYPE);

const STRAY_DROP_EVENTS = ['dragover', 'drop'] as const;

const ignoreStrayDrop = (event: Event) => event.preventDefault();

export const useMediaGridDrop = (
  onFiles: TMaybeUndefined<(files: File[]) => void>,
) => {
  const [isDragging, setIsDragging] = useState(false);
  const depth = useRef(0);
  const isEnabled = Boolean(onFiles);

  useEffect(() => {
    if (!isEnabled) return undefined;

    STRAY_DROP_EVENTS.forEach((type) =>
      window.addEventListener(type, ignoreStrayDrop),
    );

    return () =>
      STRAY_DROP_EVENTS.forEach((type) =>
        window.removeEventListener(type, ignoreStrayDrop),
      );
  }, [isEnabled]);

  if (!onFiles) return { isDragging: false, dropHandlers: {} };

  const leaveAll = () => {
    depth.current = 0;
    setIsDragging(false);
  };

  return {
    isDragging,
    dropHandlers: {
      onDragEnter: (event: DragEvent) => {
        if (!carriesFiles(event)) return;
        event.preventDefault();
        depth.current += 1;
        setIsDragging(true);
      },
      onDragOver: (event: DragEvent) => {
        if (carriesFiles(event)) event.preventDefault();
      },
      onDragLeave: () => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setIsDragging(false);
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        leaveAll();
        onFiles(Array.from(event.dataTransfer.files));
      },
    },
  };
};
