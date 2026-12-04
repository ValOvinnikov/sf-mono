import { hasNamedEntry } from '@platform/components/shared/portable-text-editor/has-named-entry';
import { WEB_ADDRESS_LINK_ANNOTATION } from '@platform/components/shared/portable-text-editor/to-editor-nodes';
import type { SchemaDefinition } from '@portabletext/editor';
import { RICH_TEXT_STYLE } from '@shinefold/config/constants';

import { TOOLBAR_DECORATORS } from './toolbar-decorators';
import { TOOLBAR_LISTS } from './toolbar-lists';
import { TOOLBAR_STYLES } from './toolbar-styles';

const SINGLE_TOGGLE_STYLES: readonly string[] = [
  RICH_TEXT_STYLE.NORMAL,
  RICH_TEXT_STYLE.H2,
];

export const hasStyleMenu = (schema: SchemaDefinition): boolean =>
  schema.styles?.some(({ name }) => !SINGLE_TOGGLE_STYLES.includes(name)) ??
  false;

export const getSchemaFormats = (schema: SchemaDefinition) => {
  const isStyleMenuShown = hasStyleMenu(schema);

  return {
    decorators: TOOLBAR_DECORATORS.filter(({ decorator }) =>
      hasNamedEntry(schema.decorators, decorator),
    ),
    styles: TOOLBAR_STYLES.filter(({ style }) =>
      hasNamedEntry(schema.styles, style),
    ),
    lists: TOOLBAR_LISTS.filter(({ listItem }) =>
      hasNamedEntry(schema.lists, listItem),
    ),
    hasStyleMenu: isStyleMenuShown,
    hasHeading:
      !isStyleMenuShown && hasNamedEntry(schema.styles, RICH_TEXT_STYLE.H2),
    hasQuote:
      isStyleMenuShown &&
      hasNamedEntry(schema.styles, RICH_TEXT_STYLE.BLOCKQUOTE),
    hasLink: hasNamedEntry(schema.annotations, WEB_ADDRESS_LINK_ANNOTATION),
  };
};
