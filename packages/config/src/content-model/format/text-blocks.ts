import type { TTextBlock } from '@shinefold/utils/portable-text';
import { isPlainObject, isString } from '@shinefold/utils/primitives';

import { readMembers } from './content-problem';

export const readTextBlocks = (value: unknown): readonly TTextBlock[] =>
  readMembers(value)
    .filter(isPlainObject)
    .map(({ children }) => ({
      children: readMembers(children)
        .filter(isPlainObject)
        .map(({ text }) => ({ text: isString(text) ? text : '' })),
    }));
