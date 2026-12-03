import type { EditorSchema } from '@portabletext/editor';
import {
  defineBehavior,
  raise,
  type SyntheticBehaviorEvent,
} from '@portabletext/editor/behaviors';
import {
  createKeyboardShortcut,
  strikeThrough,
  type KeyboardShortcut,
} from '@portabletext/keyboard-shortcuts';
import {
  RICH_TEXT_DECORATOR,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';

import { hasNamedEntry } from './has-named-entry';

const STYLE_SHORTCUT_DIGITS = [
  { digit: '0', style: RICH_TEXT_STYLE.NORMAL },
  { digit: '2', style: RICH_TEXT_STYLE.H2 },
  { digit: '3', style: RICH_TEXT_STYLE.H3 },
  { digit: '4', style: RICH_TEXT_STYLE.H4 },
] as const;

// Off a Mac, AltGr arrives as Ctrl+Alt, so matching the key's position would take keystrokes such as AZERTY's AltGr+à (@).
const styleShortcut = (digit: string) =>
  createKeyboardShortcut({
    default: [{ key: digit, ctrl: true, alt: true, meta: false, shift: false }],
    apple: ['Digit', 'Numpad'].map((position) => ({
      key: digit,
      code: `${position}${digit}`,
      ctrl: false,
      alt: true,
      meta: true,
      shift: false,
    })),
  });

const shortcutBehavior = (
  shortcut: KeyboardShortcut,
  isAllowed: (schema: EditorSchema) => boolean,
  event: SyntheticBehaviorEvent,
) =>
  defineBehavior({
    on: 'keyboard.keydown',
    guard: ({ snapshot, event: { originEvent } }) =>
      shortcut.guard(originEvent) && isAllowed(snapshot.context.schema),
    actions: [() => [raise(event)]],
  });

export const FORMAT_SHORTCUT_BEHAVIORS = [
  ...STYLE_SHORTCUT_DIGITS.map(({ digit, style }) =>
    shortcutBehavior(
      styleShortcut(digit),
      ({ styles }) => hasNamedEntry(styles, style),
      { type: 'style.add', style },
    ),
  ),
  shortcutBehavior(
    strikeThrough,
    ({ decorators }) =>
      hasNamedEntry(decorators, RICH_TEXT_DECORATOR.STRIKE_THROUGH),
    { type: 'decorator.toggle', decorator: RICH_TEXT_DECORATOR.STRIKE_THROUGH },
  ),
];
