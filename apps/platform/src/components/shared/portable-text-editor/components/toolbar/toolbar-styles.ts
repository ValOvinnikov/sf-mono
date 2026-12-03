import { RICH_TEXT_STYLE } from '@shinefold/config/constants';

export const TOOLBAR_STYLES = [
  { style: RICH_TEXT_STYLE.NORMAL, labelKey: 'paragraph' },
  { style: RICH_TEXT_STYLE.H2, labelKey: 'heading2' },
  { style: RICH_TEXT_STYLE.H3, labelKey: 'heading3' },
  { style: RICH_TEXT_STYLE.H4, labelKey: 'heading4' },
  { style: RICH_TEXT_STYLE.BLOCKQUOTE, labelKey: 'quote' },
] as const;

export type TToolbarStyle = (typeof TOOLBAR_STYLES)[number];
