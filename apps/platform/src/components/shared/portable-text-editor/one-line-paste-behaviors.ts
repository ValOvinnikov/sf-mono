import { PORTABLE_TEXT_EVENT } from '@platform/constants/portable-text';
import { defineBehavior, raise } from '@portabletext/editor/behaviors';
import * as selectors from '@portabletext/editor/selectors';
import { MEDIA_TYPE } from '@shinefold/config/constants';

const LINE_BREAK_RUN = /\s*[\r\n]+\s*/g;

export const toOneLine = (text: string) =>
  text.replace(LINE_BREAK_RUN, ' ').trim();

export const ONE_LINE_PASTE_BEHAVIORS = [
  defineBehavior({
    on: 'clipboard.paste',
    guard: ({ snapshot, event }) => {
      const text = event.originEvent.dataTransfer.getData(MEDIA_TYPE.TEXT);

      return text
        ? {
            text: toOneLine(text),
            isReplacing: selectors.isSelectionExpanded(snapshot),
          }
        : false;
    },
    actions: [
      (_, { text, isReplacing }) => [
        ...(isReplacing ? [raise({ type: PORTABLE_TEXT_EVENT.DELETE })] : []),
        raise({ type: 'insert.text', text }),
      ],
    ],
  }),
];
