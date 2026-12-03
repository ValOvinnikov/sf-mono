'use client';

import { readSlashQuery } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-control/slash-query';
import { useInsertBlock } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-control/use-insert-block';
import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { useRichTextInsertName } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/use-rich-text-insert-name';
import { useAnnounce } from '@platform/components/shared/live-region';
import { KEY } from '@platform/constants/keyboard';
import { arrowKeyIndex } from '@platform/utils/arrow-key-index/arrow-key-index';
import { useEditor } from '@portabletext/editor';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useEffect, useEffectEvent } from 'react';

import { caretAnchor } from './caret-anchor';
import { matchInserts } from './match-inserts';
import { slashMenuBehaviors } from './slash-menu-behaviors';

export const useSlashMenu = (): readonly TRichTextInsert[] => {
  const editor = useEditor();
  const t = useTranslations('contentEditor.richText.insert');
  const announce = useAnnounce();
  const nameOf = useRichTextInsertName();
  const { inserts, slashMenu, setSlashMenu } = useRichTextInsertsContext();
  const insertBlock = useInsertBlock();
  const matchesOf = (query: string) =>
    matchInserts(inserts, query, ({ type }) => nameOf(type));
  const matches = slashMenu ? matchesOf(slashMenu.query) : [];
  const matchCount = slashMenu ? matches.length : undefined;

  const sync = useEffectEvent(() => {
    if (!slashMenu) return;
    const query = readSlashQuery(editor.getSnapshot(), slashMenu.blockKey);

    if (isUndefined(query) || !hasLength(matchesOf(query))) {
      setSlashMenu(undefined);
    } else if (query !== slashMenu.query) {
      setSlashMenu({ ...slashMenu, query, highlighted: 0 });
    }
  });
  const press = useEffectEvent((key: string) => {
    if (!slashMenu) return;
    const chosen = matches[slashMenu.highlighted];

    if (key === KEY.ENTER && chosen) {
      insertBlock(chosen, { isSlashCommand: true });
    } else if (key === KEY.ESCAPE) {
      setSlashMenu(undefined);
    } else {
      setSlashMenu({
        ...slashMenu,
        highlighted:
          arrowKeyIndex(key, slashMenu.highlighted, matches.length, true) ??
          slashMenu.highlighted,
      });
    }
  });
  const isOpen = useEffectEvent(() => Boolean(slashMenu));
  const open = useEffectEvent((blockKey: string) =>
    setSlashMenu({
      blockKey,
      query: '',
      highlighted: 0,
      anchor: caretAnchor(),
    }),
  );

  const announceMatches = useEffectEvent((count: number) =>
    announce(t('matches', { count })),
  );

  useEffect(() => {
    if (!isUndefined(matchCount)) announceMatches(matchCount);
  }, [matchCount]);

  useEffect(() => {
    const unregister = slashMenuBehaviors({ isOpen, open, press }).map(
      (behavior) => editor.registerBehavior({ behavior }),
    );
    const subscriptions = [
      editor.on('selection', () => sync()),
      editor.on('blurred', () => setSlashMenu(undefined)),
    ];

    return () => {
      unregister.forEach((remove) => remove());
      subscriptions.forEach(({ unsubscribe }) => unsubscribe());
    };
  }, [editor, setSlashMenu]);

  return matches;
};
