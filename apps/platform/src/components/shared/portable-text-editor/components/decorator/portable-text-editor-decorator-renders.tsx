import type { DecoratorRender } from '@portabletext/editor';
import { RICH_TEXT_DECORATOR } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

import { portableTextEditorDecoratorVariants } from './portable-text-editor-decorator-variants';

const { code, highlight } = portableTextEditorDecoratorVariants();

export const DECORATOR_RENDERS = {
  [RICH_TEXT_DECORATOR.STRONG]: ({ children }) => <strong>{children}</strong>,
  [RICH_TEXT_DECORATOR.EM]: ({ children }) => <em>{children}</em>,
  [RICH_TEXT_DECORATOR.CODE]: ({ children }) => (
    <code className={code()}>{children}</code>
  ),
  [RICH_TEXT_DECORATOR.UNDERLINE]: ({ children }) => <u>{children}</u>,
  [RICH_TEXT_DECORATOR.STRIKE_THROUGH]: ({ children }) => <s>{children}</s>,
  [RICH_TEXT_DECORATOR.SUB]: ({ children }) => <sub>{children}</sub>,
  [RICH_TEXT_DECORATOR.SUP]: ({ children }) => <sup>{children}</sup>,
  [RICH_TEXT_DECORATOR.HIGHLIGHT]: ({ children }) => (
    <mark className={highlight()}>{children}</mark>
  ),
} as const satisfies Record<
  TValueOf<typeof RICH_TEXT_DECORATOR>,
  DecoratorRender
>;
