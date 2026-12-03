import { WEB_ADDRESS_LINK_ANNOTATION } from '@platform/components/shared/portable-text-editor/to-editor-nodes';
import type { SchemaDefinition } from '@portabletext/editor';
import type { TMaybeUndefined } from '@shinefold/config';
import { RICH_TEXT_LIST, RICH_TEXT_STYLE } from '@shinefold/config/constants';

import { TOOLBAR_DECORATORS } from './toolbar-decorators';

const hasName = (
  entries: TMaybeUndefined<readonly { name: string }[]>,
  name: string,
): boolean => entries?.some((entry) => entry.name === name) ?? false;

export const getSchemaFormats = (schema: SchemaDefinition) => ({
  decorators: TOOLBAR_DECORATORS.filter(({ decorator }) =>
    hasName(schema.decorators, decorator),
  ),
  hasHeading: hasName(schema.styles, RICH_TEXT_STYLE.H2),
  hasBulletList: hasName(schema.lists, RICH_TEXT_LIST.BULLET),
  hasNumberedList: hasName(schema.lists, RICH_TEXT_LIST.NUMBER),
  hasLink: hasName(schema.annotations, WEB_ADDRESS_LINK_ANNOTATION),
});
