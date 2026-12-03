'use client';

import {
  readSlashableBlockKey,
  readSlashQuery,
  SLASH,
} from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-control/slash-query';
import { useInsertBlock } from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-control/use-insert-block';
import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import {
  richTextInsertCopyKey,
  type TRichTextInsert,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { KEY } from '@platform/constants/keyboard';
import { arrowKeyIndex } from '@platform/utils/arrow-key-index/arrow-key-index';
import { useEditor } from '@portabletext/editor';
import {
  defineBehavior,
  effect,
  forward,
} from '@portabletext/editor/behaviors';
import { hasLength, isOneOf, isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useEffect, useEffectEvent } from 'react';

import { caretAnchor } from './caret-anchor';
import { matchInserts } from './match-inserts';

const SLASH_MENU_KEYS = [
  KEY.ARROW_UP,
  KEY.ARROW_DOWN,
  KEY.HOME,
  KEY.END,
  KEY.ENTER,
  KEY.ESCAPE,
] as const;

export const useSlashMenu = (): readonly TRichTextInsert[] => {
  const editor = useEditor();
  const t = useTranslations('contentEditor.richText.insert');
  const { inserts, slashMenu, setSlashMenu } = useRichTextInsertsContext();
  const insertBlock = useInsertBlock();
  const nameOf = ({ type }: TRichTextInsert) =>
    t(richTextInsertCopyKey.name(type));
  const matches = slashMenu
    ? matchInserts(inserts, slashMenu.query, nameOf)
    : [];

  const open = useEffectEvent((blockKey: string) =>
    setSlashMenu({
      blockKey,
      query: '',
      highlighted: 0,
      anchor: caretAnchor(),
    }),
  );
  const sync = useEffectEvent(() => {
    if (!slashMenu) return;
    const query = readSlashQuery(editor.getSnapshot(), slashMenu.blockKey);
    const isOpen =
      !isUndefined(query) && hasLength(matchInserts(inserts, query, nameOf));

    if (!isOpen) {
      setSlashMenu(undefined);
    } else if (query !== slashMenu.query) {
      setSlashMenu({ ...slashMenu, query, highlighted: 0 });
    }
  });
  const isOpen = useEffectEvent(() => Boolean(slashMenu));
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

  useEffect(() => {
    const unregister = [
      editor.registerBehavior({
        behavior: defineBehavior({
          on: 'insert.text',
          guard: ({ snapshot, event }) =>
            event.text === SLASH && !isOpen()
              ? (readSlashableBlockKey(snapshot) ?? false)
              : false,
          actions: [
            ({ event }, blockKey) => [
              forward(event),
              effect(() => open(blockKey)),
            ],
          ],
        }),
      }),
      editor.registerBehavior({
        behavior: defineBehavior({
          on: 'keyboard.keydown',
          guard: ({ event: { originEvent } }) =>
            isOpen() && isOneOf(SLASH_MENU_KEYS, originEvent.key)
              ? { key: originEvent.key }
              : false,
          actions: [(_, { key }) => [effect(() => press(key))]],
        }),
      }),
    ];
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
