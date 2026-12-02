import type {
  PREVIEW_FRAME_MESSAGE_TYPE,
  TColorMode,
  TPreviewFrameFocusMode,
} from '@shinefold/config/constants';

export type TPreviewFrameRefreshMessage = {
  type: typeof PREVIEW_FRAME_MESSAGE_TYPE.REFRESH;
  url: string;
};

export type TPreviewFrameFocusMessage = {
  type: typeof PREVIEW_FRAME_MESSAGE_TYPE.FOCUS;
  moduleIds: readonly string[];
  mode: TPreviewFrameFocusMode;
  outlineColor: string;
};

export type TPreviewFrameColorModeMessage = {
  type: typeof PREVIEW_FRAME_MESSAGE_TYPE.COLOR_MODE;
  colorMode: TColorMode;
};

export type TPreviewFrameLoadedMessage = {
  type: typeof PREVIEW_FRAME_MESSAGE_TYPE.LOADED;
};

export type TPreviewFrameEditorMessage =
  | TPreviewFrameRefreshMessage
  | TPreviewFrameFocusMessage
  | TPreviewFrameColorModeMessage;

export type TPreviewFrameMessage =
  TPreviewFrameEditorMessage | TPreviewFrameLoadedMessage;
