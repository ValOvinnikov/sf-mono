'use client';

import {
  type TInsertChoice,
  useRichTextInsertsContext,
} from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { useRichTextInsertName } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/use-rich-text-insert-name';
import { useAnnounce } from '@platform/components/shared/live-region';
import { keyGenerator, useEditor } from '@portabletext/editor';
import * as selectors from '@portabletext/editor/selectors';
import { getTextBlockText } from '@portabletext/editor/utils';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { SLASH } from './slash-query';

type TInsertFrom = Pick<TInsertChoice, 'isSlashCommand'>;

export const usePlaceBlock = () => {
  const editor = useEditor();
  const t = useTranslations('contentEditor.richText.insert');
  const announce = useAnnounce();
  const nameOf = useRichTextInsertName();
  const { setOpenKey, setSlashMenu } = useRichTextInsertsContext();

  return (
    { insert, isSlashCommand }: TInsertChoice,
    fields: Record<string, unknown> = {},
  ) => {
    const focus = selectors.getFocusTextBlock(editor.getSnapshot());
    const text = focus ? getTextBlockText(focus.node) : undefined;
    const isReplaced =
      focus && (isSlashCommand || !hasLength(text) || text === SLASH);
    const key = keyGenerator();

    editor.send({
      type: 'insert.block',
      block: { ...insert.build(), ...fields, _key: key },
      placement: 'after',
      select: 'start',
    });
    if (isReplaced) {
      editor.send({ type: 'delete.block', at: focus.path });
    }
    editor.send({ type: 'focus' });
    setSlashMenu(undefined);
    if (insert.Form) {
      setOpenKey(key);
    }
    announce(t('inserted', { kind: nameOf(insert.type) }));
  };
};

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
