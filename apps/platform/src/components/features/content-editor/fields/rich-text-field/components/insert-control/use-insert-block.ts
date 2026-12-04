'use client';

import {
  type TInsertChoice,
  useRichTextInsertsContext,
} from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';

import { usePlaceBlock } from './use-place-block';

type TInsertFrom = Pick<TInsertChoice, 'isSlashCommand'>;

export const useInsertBlock = () => {
  const placeBlock = usePlaceBlock();
  const { setChoice, setSlashMenu } = useRichTextInsertsContext();

  return (insert: TRichTextInsert, from: TInsertFrom) => {
    if (!insert.Chooser) {
      placeBlock({ insert, ...from });
      return;
    }

    setSlashMenu(undefined);
    setChoice({ insert, ...from });
  };
};
