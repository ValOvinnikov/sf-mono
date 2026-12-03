import { isTextlessPortableTextValue } from '@platform/utils/is-blank-portable-text-value/is-textless-portable-text-value';

export const toStoredRichText = (blocks: unknown[]): unknown[] =>
  isTextlessPortableTextValue(blocks) ? [] : blocks;
