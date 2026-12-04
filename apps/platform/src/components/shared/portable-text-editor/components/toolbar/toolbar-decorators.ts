import { ICONS } from '@shinefold/config';
import { RICH_TEXT_DECORATOR } from '@shinefold/config/constants';

export const TOOLBAR_DECORATORS = [
  {
    decorator: RICH_TEXT_DECORATOR.STRONG,
    labelKey: 'bold',
    icon: ICONS.BOLD,
    shortcutKey: 'B',
    isInMoreMenu: false,
    isInCompactMoreMenu: false,
  },
  {
    decorator: RICH_TEXT_DECORATOR.EM,
    labelKey: 'italic',
    icon: ICONS.ITALIC,
    shortcutKey: 'I',
    isInMoreMenu: false,
    isInCompactMoreMenu: false,
  },
  {
    decorator: RICH_TEXT_DECORATOR.UNDERLINE,
    labelKey: 'underlined',
    icon: ICONS.UNDERLINE,
    shortcutKey: 'U',
    isInMoreMenu: false,
    isInCompactMoreMenu: true,
  },
  {
    decorator: RICH_TEXT_DECORATOR.CODE,
    labelKey: 'inlineCode',
    icon: ICONS.CODE,
    shortcutKey: "'",
    isInMoreMenu: false,
    isInCompactMoreMenu: true,
  },
  {
    decorator: RICH_TEXT_DECORATOR.HIGHLIGHT,
    labelKey: 'highlight',
    icon: ICONS.HIGHLIGHT,
    isInMoreMenu: false,
    isInCompactMoreMenu: false,
  },
  {
    decorator: RICH_TEXT_DECORATOR.SUB,
    labelKey: 'subscript',
    icon: ICONS.SUBSCRIPT,
    isInMoreMenu: true,
    isInCompactMoreMenu: true,
  },
  {
    decorator: RICH_TEXT_DECORATOR.SUP,
    labelKey: 'superscript',
    icon: ICONS.SUPERSCRIPT,
    isInMoreMenu: true,
    isInCompactMoreMenu: true,
  },
  {
    decorator: RICH_TEXT_DECORATOR.STRIKE_THROUGH,
    labelKey: 'strikeThrough',
    icon: ICONS.STRIKE_THROUGH,
    isInMoreMenu: true,
    isInCompactMoreMenu: true,
  },
] as const;

export type TToolbarDecorator = (typeof TOOLBAR_DECORATORS)[number];
