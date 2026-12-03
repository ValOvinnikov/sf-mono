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

export const toStoredRichText = (blocks: unknown[]): unknown[] =>
  hasArrayGotMultipleItems(blocks) || !blocks.every(isTextlessBlock)
    ? blocks
    : [];
