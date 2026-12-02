import type { TValueOf } from '@shinefold/config/utils';

export const PREVIEW_FRAME_MESSAGE_TYPE = {
  REFRESH: 'REFRESH',
  FOCUS: 'FOCUS',
  COLOR_MODE: 'COLOR_MODE',
  LOADED: 'LOADED',
} as const;

export type TPreviewFrameMessageType = TValueOf<
  typeof PREVIEW_FRAME_MESSAGE_TYPE
>;

export const PREVIEW_FRAME_FOCUS_MODE = {
  OUTLINE: 'OUTLINE',
  DIM_REST: 'DIM_REST',
} as const;

export type TPreviewFrameFocusMode = TValueOf<typeof PREVIEW_FRAME_FOCUS_MODE>;
