import type { TRichTextShape } from '@shinefold/config/content-model/format';
import { hasLength } from '@shinefold/utils/primitives';

import { TYPESCRIPT_TYPE } from '@shinefold/config/constants';

import { toTypeName } from './type-name';
import {
  KEY_PROPERTY,
  keyed,
  objectSource,
  quote,
  typeProperty,
  union,
} from './type-source';

const SPAN_SOURCE = objectSource([
  { name: 'marks', type: 'Array<string>', isOptional: true },
  { name: 'text', type: TYPESCRIPT_TYPE.STRING, isOptional: true },
  typeProperty('span'),
  KEY_PROPERTY,
]);

const quotedUnionOr = (values: readonly string[], fallback: string): string =>
  hasLength(values) ? union(values.map(quote)) : fallback;

const markDefsSource = (annotations: readonly string[]): string =>
  hasLength(annotations)
    ? `Array<${union(annotations.map((name) => keyed(toTypeName(name))))}>`
    : TYPESCRIPT_TYPE.NULL;

export const renderRichTextShape = ({
  styles,
  lists,
  annotations,
  embeds,
}: TRichTextShape): string => {
  const block = objectSource([
    { name: 'children', type: `Array<${SPAN_SOURCE}>`, isOptional: true },
    {
      name: 'style',
      type: quotedUnionOr(styles, TYPESCRIPT_TYPE.NEVER),
      isOptional: true,
    },
    {
      name: 'listItem',
      type: quotedUnionOr(lists, TYPESCRIPT_TYPE.NEVER),
      isOptional: true,
    },
    { name: 'markDefs', type: markDefsSource(annotations), isOptional: true },
    { name: 'level', type: TYPESCRIPT_TYPE.NUMBER, isOptional: true },
    typeProperty('block'),
    KEY_PROPERTY,
  ]);

  return `Array<${union([block, ...embeds.map((name) => keyed(toTypeName(name)))])}>`;
};
