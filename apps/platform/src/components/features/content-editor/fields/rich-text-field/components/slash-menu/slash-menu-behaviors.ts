import {
  readSlashableBlockKey,
  SLASH,
} from '@platform/components/features/content-editor/fields/rich-text-field/components/insert-control/slash-query';
import { KEY } from '@platform/constants/keyboard';
import {
  defineBehavior,
  effect,
  forward,
} from '@portabletext/editor/behaviors';
import { isOneOf } from '@shinefold/utils/primitives';

const SLASH_MENU_KEYS = [
  KEY.ARROW_UP,
  KEY.ARROW_DOWN,
  KEY.ENTER,
  KEY.ESCAPE,
] as const;

type TSlashMenuHandlers = {
  isOpen: () => boolean;
  open: (blockKey: string) => void;
  press: (key: string) => void;
};

export const slashMenuBehaviors = ({
  isOpen,
  open,
  press,
}: TSlashMenuHandlers) => [
  defineBehavior({
    on: 'insert.text',
    guard: ({ snapshot, event }) =>
      event.text === SLASH && !isOpen()
        ? (readSlashableBlockKey(snapshot) ?? false)
        : false,
    actions: [
      ({ event }, blockKey) => [forward(event), effect(() => open(blockKey))],
    ],
  }),
  defineBehavior({
    on: 'keyboard.keydown',
    guard: ({ event: { originEvent } }) =>
      isOpen() && isOneOf(SLASH_MENU_KEYS, originEvent.key)
        ? { key: originEvent.key }
        : false,
    actions: [(_, { key }) => [effect(() => press(key))]],
  }),
];
