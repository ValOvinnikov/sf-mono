import { COLOR_MODE, type TColorMode } from '@shinefold/config';
import type { TValueOf } from '@shinefold/config/utils';

export const PREVIEW_MODE = {
  LIGHT: 'LIGHT',
  DARK: 'DARK',
} as const;

export type TPreviewMode = TValueOf<typeof PREVIEW_MODE>;

export const PREVIEW_MODES: readonly TPreviewMode[] =
  Object.values(PREVIEW_MODE);

export const LOCKED_PREVIEW_MODE: Partial<Record<TColorMode, TPreviewMode>> = {
  [COLOR_MODE.LIGHT]: PREVIEW_MODE.LIGHT,
  [COLOR_MODE.DARK]: PREVIEW_MODE.DARK,
};

export const PREVIEW_MODE_COLOR_MODE = {
  [PREVIEW_MODE.LIGHT]: COLOR_MODE.LIGHT,
  [PREVIEW_MODE.DARK]: COLOR_MODE.DARK,
} as const satisfies Record<TPreviewMode, TColorMode>;

export const PREVIEW_HIGHLIGHT_PROPERTY = '--platform-highlight';

// Each refresh signs a token and renders the draft uncached on the site, so typing bursts share one.
export const PREVIEW_REFRESH_INTERVAL_MS = 2_000;

export const PREVIEW_WIDTH = {
  DESKTOP: 'DESKTOP',
  MOBILE: 'MOBILE',
} as const;

export type TPreviewWidth = TValueOf<typeof PREVIEW_WIDTH>;

export const PREVIEW_READER_STATE = {
  SIGNED_OUT: 'SIGNED_OUT',
  SIGNED_IN: 'SIGNED_IN',
} as const;

export type TPreviewReaderState = TValueOf<typeof PREVIEW_READER_STATE>;

export const PREVIEW_DEVICE = {
  DESKTOP: 'DESKTOP',
  TABLET: 'TABLET',
  PHONE: 'PHONE',
} as const;

export type TPreviewDevice = TValueOf<typeof PREVIEW_DEVICE>;

export const PREVIEW_DEVICES: readonly TPreviewDevice[] =
  Object.values(PREVIEW_DEVICE);

export const PREVIEW_DEVICE_WIDTH = {
  [PREVIEW_DEVICE.DESKTOP]: 1280,
  [PREVIEW_DEVICE.TABLET]: 820,
  [PREVIEW_DEVICE.PHONE]: 390,
} as const satisfies Record<TPreviewDevice, number>;

export const PREVIEW_DEVICE_HEIGHT = {
  [PREVIEW_DEVICE.DESKTOP]: 800,
  [PREVIEW_DEVICE.TABLET]: 1180,
  [PREVIEW_DEVICE.PHONE]: 844,
} as const satisfies Record<TPreviewDevice, number>;

export const PREVIEW_HEADING_LAYOUT = {
  SECTION: 'SECTION',
  PHONE_TAB: 'PHONE_TAB',
} as const;

export type TPreviewHeadingLayout = TValueOf<typeof PREVIEW_HEADING_LAYOUT>;

export const PREVIEW_READOUT = {
  LONG_MIN_WIDTH: 476,
} as const;

export const CONTENT_PREVIEW_HIDDEN_COOKIE = 'platform-content-preview-hidden';

export const PREVIEW_FRAME_STATUS_TEST_ID = 'preview-frame-status-text';
