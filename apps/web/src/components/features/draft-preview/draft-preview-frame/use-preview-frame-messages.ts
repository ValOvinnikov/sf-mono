'use client';

import {
  PREVIEW_FRAME_MESSAGE_TYPE,
  type TMaybeNull,
  type TPreviewFrameEditorMessage,
  type TPreviewFrameLoadedMessage,
} from '@shinefold/config';
import { noop } from '@shinefold/utils/primitives';
import { applyPreviewColorMode } from '@web/utils/apply-preview-color-mode';
import { applyPreviewFrameFocus } from '@web/utils/apply-preview-frame-focus';
import { readPreviewFrameMessage } from '@web/utils/read-preview-frame-message';
import { toSameOriginPath } from '@web/utils/to-same-origin-path';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { type RefObject, useEffect, useRef } from 'react';

const LOADED_MESSAGE: TPreviewFrameLoadedMessage = {
  type: PREVIEW_FRAME_MESSAGE_TYPE.LOADED,
};

export const usePreviewFrameMessages = (
  rootRef: RefObject<TMaybeNull<HTMLElement>>,
  platformOrigin: string,
): void => {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const clearFocusRef = useRef(noop);

  useEffect(() => {
    if (window.parent === window) return;
    window.parent.postMessage(LOADED_MESSAGE, platformOrigin);
  }, [platformOrigin, pathname, search]);

  useEffect(() => {
    const handle = (message: TPreviewFrameEditorMessage) => {
      switch (message.type) {
        case PREVIEW_FRAME_MESSAGE_TYPE.REFRESH: {
          const path = toSameOriginPath(message.url, window.location.href);
          if (path) router.replace(path, { scroll: false });
          return;
        }
        case PREVIEW_FRAME_MESSAGE_TYPE.FOCUS: {
          clearFocusRef.current();
          const root = rootRef.current;
          clearFocusRef.current = root
            ? applyPreviewFrameFocus(root, message)
            : noop;
          return;
        }
        case PREVIEW_FRAME_MESSAGE_TYPE.COLOR_MODE:
          applyPreviewColorMode(message.colorMode);
      }
    };

    const handleMessageEvent = ({ origin, source, data }: MessageEvent) => {
      if (origin !== platformOrigin || source !== window.parent) return;
      const message = readPreviewFrameMessage(data);
      if (message) handle(message);
    };

    window.addEventListener('message', handleMessageEvent);
    return () => {
      window.removeEventListener('message', handleMessageEvent);
      clearFocusRef.current();
      clearFocusRef.current = noop;
    };
  }, [platformOrigin, rootRef, router]);
};
