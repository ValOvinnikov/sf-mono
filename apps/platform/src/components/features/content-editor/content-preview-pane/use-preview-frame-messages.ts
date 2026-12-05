import {
  PREVIEW_HIGHLIGHT_PROPERTY,
  PREVIEW_REFRESH_INTERVAL_MS,
} from '@platform/constants/preview';
import {
  PREVIEW_FRAME_FOCUS_MODE,
  PREVIEW_FRAME_MESSAGE_TYPE,
  type TColorMode,
  type TMaybeNull,
  type TMaybeUndefined,
  type TPreviewFrameEditorMessage,
} from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import { type RefObject, useEffect, useEffectEvent, useRef } from 'react';
import { z } from 'zod';

const loadedMessageSchema = z.object({
  type: z.literal(PREVIEW_FRAME_MESSAGE_TYPE.LOADED),
});

type TPreviewFrameMessagesOptions = {
  frameRef: RefObject<TMaybeNull<HTMLIFrameElement>>;
  siteOrigin: TMaybeUndefined<string>;
  colorMode: TColorMode;
  focusedModuleId: TMaybeUndefined<string>;
  keptModuleIds?: readonly string[];
  savedAt: TMaybeUndefined<Date>;
  fetchFrameUrl: () => Promise<TMaybeUndefined<string>>;
};

const readHighlightColor = () =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(PREVIEW_HIGHLIGHT_PROPERTY)
    .trim();

export const usePreviewFrameMessages = ({
  frameRef,
  siteOrigin,
  colorMode,
  focusedModuleId,
  keptModuleIds,
  savedAt,
  fetchFrameUrl,
}: TPreviewFrameMessagesOptions): void => {
  const lastRefreshRef = useRef(0);

  const post = useEffectEvent((message: TPreviewFrameEditorMessage) => {
    const frameWindow = frameRef.current?.contentWindow;
    if (frameWindow && siteOrigin) frameWindow.postMessage(message, siteOrigin);
  });

  const postColorMode = useEffectEvent(() =>
    post({ type: PREVIEW_FRAME_MESSAGE_TYPE.COLOR_MODE, colorMode }),
  );

  const postFocus = useEffectEvent(() => {
    const isDimming = isUndefined(focusedModuleId) && Boolean(keptModuleIds);

    post({
      type: PREVIEW_FRAME_MESSAGE_TYPE.FOCUS,
      moduleIds: isUndefined(focusedModuleId)
        ? [...(keptModuleIds ?? [])]
        : [focusedModuleId],
      mode: isDimming
        ? PREVIEW_FRAME_FOCUS_MODE.DIM_REST
        : PREVIEW_FRAME_FOCUS_MODE.OUTLINE,
      outlineColor: readHighlightColor(),
    });
  });
  const keptKey = keptModuleIds?.join(' ');

  const refresh = useEffectEvent(async () => {
    lastRefreshRef.current = Date.now();
    const url = await fetchFrameUrl();
    if (url) post({ type: PREVIEW_FRAME_MESSAGE_TYPE.REFRESH, url });
  });

  useEffect(() => {
    const handleMessage = ({ origin, source, data }: MessageEvent) => {
      if (origin !== siteOrigin) return;
      if (source !== frameRef.current?.contentWindow) return;
      if (!loadedMessageSchema.safeParse(data).success) return;
      postColorMode();
      postFocus();
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [frameRef, siteOrigin]);

  useEffect(() => {
    postColorMode();
  }, [colorMode]);

  useEffect(() => {
    postFocus();
  }, [focusedModuleId, keptKey]);

  useEffect(() => {
    if (isUndefined(savedAt)) return;
    const wait = Math.max(
      0,
      lastRefreshRef.current + PREVIEW_REFRESH_INTERVAL_MS - Date.now(),
    );
    const timer = window.setTimeout(() => void refresh(), wait);
    return () => window.clearTimeout(timer);
  }, [savedAt]);
};
