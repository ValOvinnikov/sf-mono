import {
  hasArrayGotMultipleItems,
  isString,
} from '@shinefold/utils/primitives';
import { isPlainObject } from 'remeda';

const isEmptySpan = (child: unknown) =>
  isPlainObject(child) &&
  child._type === 'span' &&
  (!isString(child.text) || child.text.trim() === '');

const isTextlessBlock = (block: unknown) =>
  isPlainObject(block) &&
  block._type === 'block' &&
  Array.isArray(block.children) &&
  block.children.every(isEmptySpan);

/** Blank whatever its marks, list item or style; `isBlankPortableTextValue` counts those as content. */
export const isTextlessPortableTextValue = (blocks: readonly unknown[]) =>
  !hasArrayGotMultipleItems(blocks) && blocks.every(isTextlessBlock);
