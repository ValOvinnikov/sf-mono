import type { EditorSchema } from '@portabletext/editor';
import {
  defineBehavior,
  raise,
  type SyntheticBehaviorEvent,
} from '@portabletext/editor/behaviors';
import {
  h2,
  h3,
  h4,
  normal,
  strikeThrough,
  type KeyboardShortcut,
} from '@portabletext/keyboard-shortcuts';
import {
  RICH_TEXT_DECORATOR,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';

import { hasNamedEntry } from './has-named-entry';

const STYLE_SHORTCUTS = [
  { shortcut: normal, style: RICH_TEXT_STYLE.NORMAL },
  { shortcut: h2, style: RICH_TEXT_STYLE.H2 },
  { shortcut: h3, style: RICH_TEXT_STYLE.H3 },
  { shortcut: h4, style: RICH_TEXT_STYLE.H4 },
] as const;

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
  ...STYLE_SHORTCUTS.map(({ shortcut, style }) =>
    shortcutBehavior(shortcut, ({ styles }) => hasNamedEntry(styles, style), {
      type: 'style.add',
      style,
    }),
  ),
  shortcutBehavior(
    strikeThrough,
    ({ decorators }) =>
      hasNamedEntry(decorators, RICH_TEXT_DECORATOR.STRIKE_THROUGH),
    { type: 'decorator.toggle', decorator: RICH_TEXT_DECORATOR.STRIKE_THROUGH },
  ),
];
