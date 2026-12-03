import { ICONS } from '@shinefold/config';
import { RICH_TEXT_DECORATOR } from '@shinefold/config/constants';

export const TOOLBAR_DECORATORS = [
  {
    decorator: RICH_TEXT_DECORATOR.STRONG,
    labelKey: 'bold',
    icon: ICONS.BOLD,
    shortcutKey: 'B',
    isInMoreMenu: false,
    isInPhoneMoreMenu: false,
  },
  {
    decorator: RICH_TEXT_DECORATOR.EM,
    labelKey: 'italic',
    icon: ICONS.ITALIC,
    shortcutKey: 'I',
    isInMoreMenu: false,
    isInPhoneMoreMenu: false,
  },
  {
    decorator: RICH_TEXT_DECORATOR.UNDERLINE,
    labelKey: 'underlined',
    icon: ICONS.UNDERLINE,
    shortcutKey: 'U',
    isInMoreMenu: false,
    isInPhoneMoreMenu: true,
  },
  {
    decorator: RICH_TEXT_DECORATOR.CODE,
    labelKey: 'inlineCode',
    icon: ICONS.CODE,
    shortcutKey: "'",
    isInMoreMenu: false,
    isInPhoneMoreMenu: true,
  },
  {
    decorator: RICH_TEXT_DECORATOR.HIGHLIGHT,
    labelKey: 'highlight',
    icon: ICONS.HIGHLIGHT,
    isInMoreMenu: false,
    isInPhoneMoreMenu: false,
  },
  {
    decorator: RICH_TEXT_DECORATOR.SUB,
    labelKey: 'subscript',
    icon: ICONS.SUBSCRIPT,
    isInMoreMenu: true,
    isInPhoneMoreMenu: true,
  },
  {
    decorator: RICH_TEXT_DECORATOR.SUP,
    labelKey: 'superscript',
    icon: ICONS.SUPERSCRIPT,
    isInMoreMenu: true,
    isInPhoneMoreMenu: true,
  },
  {
    decorator: RICH_TEXT_DECORATOR.STRIKE_THROUGH,
    labelKey: 'strikeThrough',
    icon: ICONS.STRIKE_THROUGH,
    isInMoreMenu: true,
    isInPhoneMoreMenu: true,
  },
] as const;

export type TToolbarDecorator = (typeof TOOLBAR_DECORATORS)[number];
