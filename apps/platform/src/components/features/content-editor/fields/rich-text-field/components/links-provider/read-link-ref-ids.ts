import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { readObject } from '@shinefold/config/content-model';
import { isPlainObject } from '@shinefold/utils/primitives';
import { unique } from 'remeda';

const readMarkDefs = (block: unknown): unknown[] => {
  const { markDefs } = readObject(block);

  return Array.isArray(markDefs) ? markDefs.filter(isPlainObject) : [];
};

export const readLinkRefIds = (blocks: readonly unknown[]): string[] =>
  unique(
    blocks.flatMap(readMarkDefs).flatMap((markDef) => {
      const { _type: type, link } = readObject(markDef);
      const linkId =
        type === PORTABLE_TEXT_BLOCK_TYPE.LINK_REF
          ? readReferenceId(link)
          : undefined;

      return linkId ? [linkId] : [];
    }),
  );
