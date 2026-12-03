import { isBlankPortableTextValue } from '@platform/utils/is-blank-portable-text-value/is-blank-portable-text-value';

export const toStoredRichText = (blocks: unknown[]): unknown[] =>
  isBlankPortableTextValue(blocks) ? [] : blocks;
